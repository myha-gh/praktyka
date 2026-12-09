import type { EventApi } from "@fullcalendar/core"
import { lessonTypes } from "@/shared/lib/pnu-schedule"
import type { CalendarEvent, PnuLesson } from "@/shared/types/types"

export const timeFormat = { hour: "2-digit", minute: "2-digit", hour12: false } as const


export type TaskReference = { projectId: string; taskId: string }
export type SavedCalendarEvent = CalendarEvent & { task?: TaskReference; timeOverride?: boolean }

const lessonIdPrefix = "pnu-"

export function isLessonEvent(id: string) {
  return id.startsWith(lessonIdPrefix)
}

export function lessonEvents(lessons: PnuLesson[]): CalendarEvent[] {
  const seen = new Map<string, number>()
  return lessons.map(lesson => {
    const base = `${lessonIdPrefix}${lesson.date}-${lesson.number}`
    const index = seen.get(base) ?? 0
    seen.set(base, index + 1)
    const type = lesson.type && (lessonTypes[lesson.type] ?? lesson.type)
    return {
      id: `${base}-${index}`,
      title: lesson.subject,
      start: `${lesson.date}T${lesson.start}:00`,
      end: `${lesson.date}T${lesson.end}:00`,
      description: [type, lesson.teacher, lesson.room].filter(Boolean).join(" · ") || undefined,
      meetingLink: lesson.link,
      className: "lesson-event",
    }
  })
}

export function meetingLink(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

export function describeEventTime({ start, end, allDay }: EventApi) {
  if (!start) return ""
  const date = (value: Date) => value.toLocaleDateString("uk", { dateStyle: "long" })
  const time = (value: Date) => value.toLocaleTimeString("uk", timeFormat)
  if (allDay) return `${date(start)} · Увесь день`
  if (!end) return `${date(start)} · ${time(start)}`
  if (start.toDateString() === end.toDateString()) return `${date(start)} · ${time(start)}–${time(end)}`
  return `${date(start)} · ${time(start)} – ${date(end)} · ${time(end)}`
}

export type Period = "week" | "month"

export const weekdays = new Intl.DateTimeFormat("uk", { weekday: "short" })
export const periodOrder: Period[] = ["week", "month"]
export const monthOffsets = [-1, 0, 1]
export const periodLabels: Record<Period, string> = { week: "Тиждень", month: "Місяць" }

export const weekTitleFormat = { year: "numeric", month: "short", day: "numeric" } as const

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

function startOfWeek(date: Date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

export function periodEnd(period: Period, start: Date) {
  return period === "week" ? addDays(start, 7) : addMonths(start, 1)
}

export const weekView = "weekCarousel"

export const carouselViews = {
  [weekView]: {
    type: "timeGrid",
    visibleRange: (date: Date) => ({ start: addDays(startOfWeek(date), -7), end: addDays(startOfWeek(date), 14) }),
  },
}

export function parseDay(day: string) {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

const monthFormat = new Intl.DateTimeFormat("uk", { month: "long", year: "numeric" })

export function formatMonth(date: Date) {
  const text = monthFormat.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}
