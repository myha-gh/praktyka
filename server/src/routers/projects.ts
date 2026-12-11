import { z } from "zod"
import { projectFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

export const projectsRouter = router({
  list: groupProcedure.query(({ ctx }) => ctx.workspace.projects.list()),
  save: groupProcedure.input(projectFields).mutation(({ ctx, input }) =>
    ctx.workspace.projects.save(input),
  ),
  delete: groupProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    await ctx.workspace.projects.delete(input.id)
    return { ok: true }
  }),
})
