import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { tasks, calendarEvents } from "../db/schema.ts";
import { projectAccess } from "../lib/access.ts";
import { eventFields } from "../lib/resource-fields.ts";
import { groupProcedure, router } from "../trpc.ts";

function calendarValue(value: string, allDay: boolean) {
  const local = value.replace(" ", "T");
  return allDay ? local.slice(0, 10) : local;
}
function eventRecord(
  event: typeof calendarEvents.$inferSelect,
  projectId: string | null,
) {
  return {
    id: event.id,
    title: event.title,
    start: calendarValue(event.start, event.allDay),
    end: event.end ? calendarValue(event.end, event.allDay) : undefined,
    allDay: event.allDay,
    description: event.description ?? undefined,
    meetingLink: event.meetingLink ?? undefined,
    className: event.taskId
      ? "task-event"
      : event.id.startsWith("pnu-")
        ? "lesson-event"
        : "custom-event",
    timeOverride: event.timeOverride,
    task:
      event.taskId && projectId
        ? { projectId, taskId: event.taskId }
        : undefined,
  };
}
export const calendarRouter = router({
  list: groupProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({ event: calendarEvents, projectId: tasks.projectId })
      .from(calendarEvents)
      .leftJoin(tasks, eq(tasks.id, calendarEvents.taskId))
      .where(eq(calendarEvents.ownerId, ctx.user.id));
    return rows.map(({ event, projectId }) => eventRecord(event, projectId));
  }),
  save: groupProcedure.input(eventFields).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      if (input.task) {
        await projectAccess(tx, input.task.projectId, ctx.user.id, {
          lock: true,
        });
        const [task] = await tx
          .select({ id: tasks.id })
          .from(tasks)
          .where(
            and(
              eq(tasks.id, input.task.taskId),
              eq(tasks.projectId, input.task.projectId),
            ),
          );
        if (!task)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Завдання не знайдено.",
          });
      }
      const values = {
        title: input.title,
        start: input.start,
        end: input.end ?? null,
        allDay: input.allDay ?? false,
        description: input.description ?? null,
        meetingLink: input.meetingLink ?? null,
        timeOverride: input.timeOverride ?? false,
        taskId: input.task?.taskId ?? null,
      };
      const [row] = await tx
        .insert(calendarEvents)
        .values({ id: input.id, ownerId: ctx.user.id, ...values })
        .onConflictDoUpdate({
          target: [calendarEvents.ownerId, calendarEvents.id],
          set: values,
        })
        .returning();
      return eventRecord(row!, input.task?.projectId ?? null);
    }),
  ),
  delete: groupProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(calendarEvents)
        .where(
          and(
            eq(calendarEvents.id, input.id),
            eq(calendarEvents.ownerId, ctx.user.id),
          ),
        );
      return { ok: true };
    }),
});
