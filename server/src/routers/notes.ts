import { TRPCError } from "@trpc/server"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { notes } from "../db/schema.ts"
import { projectAccess } from "../lib/access.ts"
import { noteFields } from "../lib/resource-fields.ts"
import { groupProcedure, router } from "../trpc.ts"

function noteRecord(row: typeof notes.$inferSelect) {
  return { id: row.id, projectId: row.projectId ?? undefined, title: row.title, body: row.body,
    createdAt: row.createdAt.toISOString() }
}
export const notesRouter = router({
  list: groupProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.select().from(notes).where(eq(notes.ownerId, ctx.user.id))
    return rows.map(noteRecord)
  }),
  get: groupProcedure.input(z.object({ id: z.uuid() })).query(async ({ ctx, input }) => {
    const [row] = await ctx.db.select().from(notes).where(and(eq(notes.id, input.id), eq(notes.ownerId, ctx.user.id)))
    if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Нотатку не знайдено." })
    if (row.projectId) await projectAccess(ctx.db, row.projectId, ctx.user.id)
    return noteRecord(row)
  }),
  save: groupProcedure.input(noteFields).mutation(({ ctx, input }) => ctx.db.transaction(async tx => {
    if (input.projectId) await projectAccess(tx, input.projectId, ctx.user.id, { lock: true })
    const values = { title: input.title, body: input.body, projectId: input.projectId ?? null }
    const [row] = await tx.insert(notes).values({ id: input.id, ownerId: ctx.user.id, ...values })
      .onConflictDoUpdate({ target: notes.id, set: values, setWhere: eq(notes.ownerId, ctx.user.id) }).returning()
    if (!row) throw new TRPCError({ code: "FORBIDDEN" })
    return noteRecord(row)
  })),
  delete: groupProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    await ctx.db.delete(notes).where(and(eq(notes.id, input.id), eq(notes.ownerId, ctx.user.id)))
    return { ok: true }
  }),
})
