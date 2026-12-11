import { z } from "zod"
import { taskFields, taskEditableFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

export const tasksRouter = router({
  list: groupProcedure.query(({ ctx }) => ctx.workspace.tasks.list()),
  create: groupProcedure.input(taskFields).mutation(async ({ ctx, input }) => {
    await ctx.workspace.tasks.createMany(input.projectId, [input])
    return { id: input.id }
  }),
  createMany: groupProcedure
    .input(z.object({
      projectId: z.uuid(),
      tasks: z.array(taskFields.omit({ projectId: true })).min(1).max(200),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.workspace.tasks.createMany(input.projectId, input.tasks)
      return { ids: input.tasks.map(task => task.id) }
    }),
  update: groupProcedure
    .input(z.object({ id: z.uuid(), projectId: z.uuid(), changes: taskEditableFields.partial() }))
    .mutation(({ ctx, input }) => ctx.workspace.tasks.update(input.id, input.projectId, input.changes)),
  delete: groupProcedure
    .input(z.object({ id: z.uuid(), projectId: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.workspace.tasks.delete(input.id, input.projectId)
      return { ok: true }
    }),
})
