import type { PnuGroup, PnuLesson } from "@/shared/types/types"

const siteOrigin = "https://asu-sto.pnu.edu.ua"
export const pnuSemester = "2026-2027-1"
const timeoutMs = 30_000

export class PnuLoadError extends Error {}

function loadScriptGlobal(src: string, name: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe")
    frame.setAttribute("sandbox", "allow-scripts")
    frame.setAttribute("aria-hidden", "true")
    frame.tabIndex = -1
    frame.style.display = "none"

    const timer = window.setTimeout(() => finish(new PnuLoadError("Сайт розкладу не відповідає.")), timeoutMs)

    function finish(result: PnuLoadError | { value: unknown }) {
      window.clearTimeout(timer)
      window.removeEventListener("message", onMessage)
      frame.remove()
      if (result instanceof PnuLoadError) reject(result)
      else resolve(result.value)
    }

    function onMessage(event: MessageEvent) {
      if (event.source !== frame.contentWindow) return
      const data: unknown = event.data
      if (data && typeof data === "object" && "ok" in data && data.ok === true && "value" in data) {
        finish({ value: data.value })
      } else {
        finish(new PnuLoadError("Не вдалося завантажити дані з сайту розкладу."))
      }
    }

    window.addEventListener("message", onMessage)
    frame.srcdoc = `<!doctype html><meta charset="utf-8">
<script src="${encodeURI(src)}"></script>
<script>parent.postMessage(typeof ${name} === "undefined" ? { ok: false } : { ok: true, value: ${name} }, "*")</script>`
    document.body.append(frame)
  })
}

function fresh(url: string) {
  return `${url}?v=${Date.now()}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function list(value: unknown, what: string): unknown[] {
  if (!Array.isArray(value)) throw new PnuLoadError(`Сайт розкладу повернув некоректний ${what}.`)
  return value
}

function parseGroup(item: unknown): PnuGroup | undefined {
  if (!isRecord(item)) return undefined
  const { f, i, c, l } = item
  const name = text(l)
  return Number.isInteger(f) && Number.isInteger(i) && Number.isInteger(c) && name
    ? { faculty: f as number, id: i as number, course: c as number, name }
    : undefined
}

const datePattern = /^\d{4}-\d{2}-\d{2}$/
const timePattern = /^\d{2}:\d{2}$/

function parseLesson(item: unknown): PnuLesson | undefined {
  if (!isRecord(item)) return undefined
  const { d, li, ls, le, l, lt, t, vr, link } = item
  const subject = text(l)
  if (typeof d !== "string" || !datePattern.test(d) || !Number.isInteger(li) || !subject) return undefined
  if (typeof ls !== "string" || !timePattern.test(ls) || typeof le !== "string" || !timePattern.test(le)) return undefined
  const lesson: PnuLesson = { date: d, number: li as number, start: ls, end: le, subject }
  const type = text(lt)
  const teacher = text(t)
  const room = text(vr)
  const url = text(link)
  if (type) lesson.type = type
  if (teacher) lesson.teacher = teacher
  if (room) lesson.room = room
  if (url) lesson.link = url
  return lesson
}

export async function loadPnuGroups(): Promise<PnuGroup[]> {
  const raw = await loadScriptGlobal(fresh(`${siteOrigin}/${pnuSemester}/data/groups-list.js`), "PNUgroups")
  const groups = list(raw, "список груп").map(parseGroup).filter(group => group !== undefined)
  if (!groups.length) throw new PnuLoadError("Сайт розкладу повернув порожній список груп.")
  return groups
}

function groupFolder(group: PnuGroup) {
  return `${group.faculty}/${`000000${group.id}`.slice(-6)}`
}

export async function loadPnuSchedule(group: PnuGroup): Promise<PnuLesson[]> {
  const raw = await loadScriptGlobal(
    fresh(`${siteOrigin}/${pnuSemester}/static/groups/${groupFolder(group)}/index.js`),
    "PNUschedule",
  )
  return list(raw, "розклад").map(parseLesson).filter(lesson => lesson !== undefined)
}
