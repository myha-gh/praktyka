import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { teachers } from "../db/schema.ts";
import { groupProcedure, router } from "../trpc.ts";

const fields = z.object({
  id: z.uuid(),
  fullName: z.string().trim().min(1),
  notes: z.string().max(20000).default(""),
  email: z.email().nullable().default(null),
});
const columns = {
  id: teachers.id,
  fullName: teachers.fullName,
  notes: teachers.notes,
  email: teachers.email,
};
export const teachersRouter = router({
  list: groupProcedure.query(({ ctx }) =>
    ctx.db
      .select(columns)
      .from(teachers)
      .where(eq(teachers.ownerId, ctx.user.id))
      .orderBy(teachers.fullName),
  ),
  save: groupProcedure.input(fields).mutation(async ({ ctx, input }) => {
    const [row] = await ctx.db
      .insert(teachers)
      .values({ ...input, ownerId: ctx.user.id })
      .onConflictDoUpdate({
        target: teachers.id,
        set: {
          fullName: input.fullName,
          notes: input.notes,
          email: input.email,
        },
        setWhere: eq(teachers.ownerId, ctx.user.id),
      })
      .returning(columns);
    if (!row)
      throw new TRPCError({
        code: "CONFLICT",
        message: "Профіль належить іншому користувачу.",
      });
    return row;
  }),
  delete: groupProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const rows = await ctx.db
        .delete(teachers)
        .where(
          and(eq(teachers.id, input.id), eq(teachers.ownerId, ctx.user.id)),
        )
        .returning({ id: teachers.id });
      return { deleted: rows.length > 0 };
    }),
});
