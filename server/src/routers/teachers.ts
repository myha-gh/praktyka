import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { groupProcedure, router } from "../trpc.ts"

const fields = z.object({
  id: z.uuid(),
  fullName: z.string().trim().min(1),
  notes: z.string().max(20000).default(""),
  email: z.email().nullable().default(null),
})

export const teachersRouter = router({
  list: groupProcedure.query(({ ctx }) => ctx.workspace.teachers.list()),
  save: groupProcedure.input(fields).mutation(async ({ ctx, input }) => {
    const row = await ctx.workspace.teachers.save(input)
    if (!row) throw new TRPCError({ code: "CONFLICT", message: "Профіль належить іншому користувачу." })
    return row
  }),
  delete: groupProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => ({
    deleted: await ctx.workspace.teachers.delete(input.id),
  })),
})
