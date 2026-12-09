import type { Task } from "@/shared/types/types"
import { calendarDate } from "@/features/project/lib/deadline-calendar"
import { isLessonEvent, type SavedCalendarEvent } from "./calendar-events"

export const timeHours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"))
export const timeMinutes = ["00", "15", "30", "45"]
const minimumBlockDuration = 15 * 60 * 1000

export type TaskBlockDraft = { task: Task; start: Date }

export function localDateTime(date: Date) {
  return `${calendarDate(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:00`
}

export function defaultBlockEnd(start: Date) {
  return new Date(start.getTime() + 60 * 60 * 1000)
}

export function validBlockRange(start: Date, end: Date) {
  return Number.isFinite(start.getTime()) && Number.isFinite(end.getTime()) && end.getTime() - start.getTime() >= minimumBlockDuration
}

export function retimeEvent(event: SavedCalendarEvent, start: Date, end: Date): SavedCalendarEvent {
  if (!validBlockRange(start, end)) throw new Error("Invalid event range")
  return {
    ...event,
    start: localDateTime(start),
    end: localDateTime(end),
    timeOverride: isLessonEvent(event.id) || undefined,
  }
}

export function createTaskBlock(task: Task, start: Date, end = defaultBlockEnd(start)): SavedCalendarEvent {
  if (!task.projectId || !validBlockRange(start, end)) throw new Error("Invalid task block")
  return {
    id: `work-${crypto.randomUUID()}`,
    title: task.title,
    description: task.projectTitle,
    start: localDateTime(start),
    end: localDateTime(end),
    allDay: false,
    className: "task-event",
    task: { projectId: task.projectId, taskId: task.id },
  }
}

export function scheduledTaskKeys(events: SavedCalendarEvent[]) {
  return new Set(events.flatMap(event => event.task ? [event.task.taskId] : []))
}
