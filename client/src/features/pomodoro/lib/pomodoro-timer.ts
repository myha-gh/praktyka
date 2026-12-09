import { Coffee, Focus } from "lucide-react"
import { queryClient } from "@/shared/lib/query-client"
import type { Durations, PomodoroMode as Mode, Timer } from "@/shared/types/types"

export const modes: { id: Mode; label: string; icon: typeof Focus }[] = [
  { id: "focus", label: "Фокус", icon: Focus },
  { id: "break", label: "Перерва", icon: Coffee },
]

export const maxMinutes = 180
const defaultMinutes: Durations = { focus: 25, break: 5 }
const timerKey = ["pomodoro-timer"]

export function validMinutes(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= maxMinutes
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value)
}

export function readMinutes(saved?: Partial<Durations>): Durations {
  return validMinutes(saved?.focus) && validMinutes(saved?.break)
    ? { focus: saved.focus, break: saved.break }
    : defaultMinutes
}

export function freshTimer(mode: Mode, minutes: Durations): Timer {
  return { mode, remaining: minutes[mode] * 60_000, deadline: null }
}

export function readTimer(minutes: Durations): Timer {
  const timer = queryClient.getQueryData<Timer>(timerKey) as Partial<Timer> | undefined
  if ((timer?.mode === "focus" || timer?.mode === "break")
    && isFiniteNumber(timer.remaining) && timer.remaining >= 0 && timer.remaining <= minutes[timer.mode] * 60_000
    && (timer.deadline === null || isFiniteNumber(timer.deadline))) {
    return { mode: timer.mode, remaining: timer.remaining, deadline: timer.deadline }
  }
  return freshTimer("focus", minutes)
}

export function writeTimer(timer: Timer) {
  queryClient.setQueryData(timerKey, timer)
}

export function formatTime(ms: number) {
  const seconds = Math.ceil(ms / 1000)
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`
}
