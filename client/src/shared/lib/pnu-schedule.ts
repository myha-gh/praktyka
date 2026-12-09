import { loadPnuGroups, loadPnuSchedule, PnuLoadError, pnuSemester } from "@/shared/lib/pnu-source"
import { queryClient } from "@/shared/lib/query-client"
import type { PnuGroup, PnuLesson } from "@/shared/types/types"
import { syncLabels, toastSync } from "@/shared/lib/sync-toast"
import { createListeners } from "@/shared/lib/listeners"
import { createSerialQueue } from "@/shared/lib/serial-queue"

export const lessonTypes: Record<string, string> = {
  Л: "Лекція",
  Лаб: "Лабораторна",
  ПрС: "Практичне",
  Екз: "Екзамен",
  КЕк: "Консультація",
  КСР: "Контроль самостійної роботи",
}

export function normalizeGroupName(value: string) {
  return value.toLocaleLowerCase("uk").replace(/[\s\-–—]/g, "")
}

export function groupKey(group: PnuGroup) {
  return `${group.faculty}/${group.id}`
}

const day = 24 * 60 * 60 * 1000
const groupsMaxAge = 30 * day
const scheduleMaxAge = 7 * day

type PnuData = {
  groups: PnuGroup[]
  groupsFetchedAt: number | null
  schedule: { group: string; fetchedAt: number; lessons: PnuLesson[] } | null
  syncing: boolean
  error: string | null
}

let state: PnuData = { groups: [], groupsFetchedAt: null, schedule: null, syncing: false, error: null }

const listeners = createListeners()

function update(changes: Partial<PnuData>) {
  state = { ...state, ...changes }
  listeners.notify()
}

export const subscribePnuData = listeners.subscribe

export function getPnuData() {
  return state
}

export function groupLessons(data: PnuData, group: PnuGroup): PnuLesson[] {
  const key = groupKey(group)
  return data.schedule?.group === key ? data.schedule.lessons : []
}

function isStale(fetchedAt: number | null | undefined, maxAge: number) {
  return !fetchedAt || Date.now() - fetchedAt > maxAge || fetchedAt > Date.now()
}

async function syncGroups(force: boolean) {
  if (!force && !isStale(state.groupsFetchedAt, groupsMaxAge)) return true
  const groups = await queryClient.fetchQuery({ queryKey: ["pnu-groups", pnuSemester], queryFn: loadPnuGroups, staleTime: force ? 0 : groupsMaxAge })
  const fetchedAt = Date.now()
  update({ groups, groupsFetchedAt: fetchedAt })
  return true
}

let wantedGroup: string | null = null

async function syncSchedule(group: PnuGroup | null, force: boolean) {
  wantedGroup = group && groupKey(group)
  if (!group) return true
  const key = groupKey(group)
  const current = state.schedule?.group === key ? state.schedule : null
  if (!force && !isStale(current?.fetchedAt, scheduleMaxAge)) return true
  const lessons = await queryClient.fetchQuery({ queryKey: ["pnu-schedule", pnuSemester, key], queryFn: () => loadPnuSchedule(group), staleTime: force ? 0 : scheduleMaxAge })
  if (wantedGroup !== key) return true
  const fetchedAt = Date.now()
  update({ schedule: { group: key, fetchedAt, lessons } })
  return true
}

async function runSync(group: PnuGroup | null, force: boolean) {
  update({ syncing: true, error: null })
  const results = await Promise.allSettled([syncGroups(force), syncSchedule(group, force)])
  const failure = results.find(result => result.status === "rejected")
  const error = failure
    ? failure.reason instanceof PnuLoadError ? failure.reason.message : "Не вдалося оновити розклад."
    : null
  update({ syncing: false, error })
  return !error
}

const enqueue = createSerialQueue()

export function syncPnuData(group: PnuGroup | null, { force = false } = {}): Promise<boolean> {
  const run = enqueue(() => runSync(group, force))
  void toastSync(syncLabels.schedule, run.then(ok => (ok ? null : state.error ?? "Не вдалося оновити розклад.")))
  return run
}
