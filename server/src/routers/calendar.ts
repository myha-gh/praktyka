import { z } from "zod"
import { eventFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

export const calendarRouter = router({
  list: groupProcedure.query(({ ctx }) => ctx.workspace.calendar.list()),
  save: groupProcedure.input(eventFields).mutation(({ ctx, input }) => ctx.workspace.calendar.save(input)),
  delete: groupProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    await ctx.workspace.calendar.delete(input.id)
    return { ok: true }
  }),
})
