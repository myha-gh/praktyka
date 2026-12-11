import { preferencesFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

export const preferencesRouter = router({
  get: groupProcedure.query(({ ctx }) => ctx.workspace.preferences.get()),
  patch: groupProcedure.input(preferencesFields).mutation(async ({ ctx, input }) => {
    await ctx.workspace.preferences.patch(input)
    return { ok: true }
  }),
})
