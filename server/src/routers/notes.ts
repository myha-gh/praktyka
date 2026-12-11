import { z } from "zod"
import { noteFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

export const notesRouter = router({
  list: groupProcedure.query(({ ctx }) => ctx.workspace.notes.list()),
  get: groupProcedure.input(z.object({ id: z.uuid() })).query(({ ctx, input }) =>
    ctx.workspace.notes.get(input.id),
  ),
  save: groupProcedure.input(noteFields).mutation(({ ctx, input }) => ctx.workspace.notes.save(input)),
  delete: groupProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    await ctx.workspace.notes.delete(input.id)
    return { ok: true }
  }),
})
