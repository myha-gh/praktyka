import { eq } from "drizzle-orm";
import { userPreferences } from "../db/schema.ts";
import { preferencesFields } from "../lib/resource-fields.ts";
import { groupProcedure, router } from "../trpc.ts";

export const preferencesRouter = router({
  get: groupProcedure.query(async ({ ctx }) => {
    const [row] = await ctx.db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, ctx.user.id));
    return {
      hiddenSubjects: row?.hiddenSubjects ?? [],
      minutes: {
        focus: row?.focusMinutes ?? 25,
        break: row?.breakMinutes ?? 5,
      },
    };
  }),
  patch: groupProcedure
    .input(preferencesFields)
    .mutation(async ({ ctx, input }) => {
      if (input.hiddenSubjects !== undefined || input.minutes !== undefined) {
        const values = {
          hiddenSubjects: input.hiddenSubjects,
          focusMinutes: input.minutes?.focus,
          breakMinutes: input.minutes?.break,
        };
        await ctx.db
          .insert(userPreferences)
          .values({ userId: ctx.user.id, ...values })
          .onConflictDoUpdate({ target: userPreferences.userId, set: values });
      }
      return { ok: true };
    }),
});
