import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { tasks } from "../db/schema.ts";
import { projectAccess } from "../lib/access.ts";
import { createTaskRecords, listTaskRecords } from "../lib/task-records.ts";
import { taskFields, taskEditableFields } from "../lib/resource-fields.ts";
import { groupProcedure, router } from "../trpc.ts";

export const tasksRouter = router({
  list: groupProcedure.query(({ ctx }) => listTaskRecords(ctx.db, ctx.user.id)),
  create: groupProcedure.input(taskFields).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      await createTaskRecords(tx, ctx.user.id, input.projectId, [input]);
      return { id: input.id };
    }),
  ),
  createMany: groupProcedure
    .input(
      z.object({
        projectId: z.uuid(),
        tasks: z
          .array(taskFields.omit({ projectId: true }))
          .min(1)
          .max(200),
      }),
    )
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        await createTaskRecords(tx, ctx.user.id, input.projectId, input.tasks);
        return { ids: input.tasks.map((task) => task.id) };
      }),
    ),
  update: groupProcedure
    .input(
      z.object({
        id: z.uuid(),
        projectId: z.uuid(),
        changes: taskEditableFields.partial(),
      }),
    )
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        const { project } = await projectAccess(
          tx,
          input.projectId,
          ctx.user.id,
          { lock: true },
        );
        if (project.archived)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Проект архівовано.",
          });
        const c = input.changes;
        const [row] = await tx
          .update(tasks)
          .set({
            title: c.title,
            note: c.note,
            status: c.status,
            ...(c.due !== undefined
              ? { dueAt: c.due ? new Date(c.due) : null }
              : {}),
          })
          .where(
            and(eq(tasks.id, input.id), eq(tasks.projectId, input.projectId)),
          )
          .returning({ id: tasks.id });
        if (!row)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Завдання не знайдено.",
          });
        return row;
      }),
    ),
  delete: groupProcedure
    .input(z.object({ id: z.uuid(), projectId: z.uuid() }))
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        await projectAccess(tx, input.projectId, ctx.user.id, { lock: true });
        await tx
          .delete(tasks)
          .where(
            and(eq(tasks.id, input.id), eq(tasks.projectId, input.projectId)),
          );
        return { ok: true };
      }),
    ),
});
