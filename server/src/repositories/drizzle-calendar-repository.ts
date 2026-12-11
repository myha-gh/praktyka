import { and, eq } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { tasks, calendarEvents } from "../db/schema.ts"
import type { CalendarEvent, CalendarInput, CalendarRepository } from "./contracts.ts"
import { requireProject } from "./project-access.ts"
import { RepositoryError } from "./repository-error.ts"

function calendarValue(value: string, allDay: boolean) {
  const local = value.replace(" ", "T")
  return allDay ? local.slice(0, 10) : local
}
function eventRecord(event: typeof calendarEvents.$inferSelect, projectId: string | null): CalendarEvent {
  return {
    id: event.id, title: event.title,
    start: calendarValue(event.start, event.allDay),
    end: event.end ? calendarValue(event.end, event.allDay) : undefined,
    allDay: event.allDay, description: event.description ?? undefined,
    meetingLink: event.meetingLink ?? undefined,
    className: event.taskId ? "task-event" : event.id.startsWith("pnu-") ? "lesson-event" : "custom-event",
    timeOverride: event.timeOverride,
    task: event.taskId && projectId ? { projectId, taskId: event.taskId } : undefined,
  }
}

export class DrizzleCalendarRepository implements CalendarRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async list(): Promise<CalendarEvent[]> {
    const rows = await this.db.select({ event: calendarEvents, projectId: tasks.projectId })
      .from(calendarEvents).leftJoin(tasks, eq(tasks.id, calendarEvents.taskId))
      .where(eq(calendarEvents.ownerId, this.ownerId))
    return rows.map(({ event, projectId }) => eventRecord(event, projectId))
  }

  async save(input: CalendarInput): Promise<CalendarEvent> {
    return this.db.transaction(async tx => {
      if (input.task) {
        await requireProject(tx, input.task.projectId, this.ownerId, true)
        const [task] = await tx.select({ id: tasks.id }).from(tasks).where(and(
          eq(tasks.id, input.task.taskId), eq(tasks.projectId, input.task.projectId),
        ))
        if (!task) throw new RepositoryError("NOT_FOUND", "Завдання не знайдено.")
      }
      const values = {
        title: input.title, start: input.start, end: input.end ?? null, allDay: input.allDay ?? false,
        description: input.description ?? null, meetingLink: input.meetingLink ?? null,
        timeOverride: input.timeOverride ?? false, taskId: input.task?.taskId ?? null,
      }
      const [row] = await tx.insert(calendarEvents).values({ id: input.id, ownerId: this.ownerId, ...values })
        .onConflictDoUpdate({ target: [calendarEvents.ownerId, calendarEvents.id], set: values }).returning()
      return eventRecord(row!, input.task?.projectId ?? null)
    })
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(calendarEvents).where(and(
      eq(calendarEvents.id, id), eq(calendarEvents.ownerId, this.ownerId),
    ))
  }
}
