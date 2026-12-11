import { z } from "zod";
import { authedProcedure, router } from "../trpc.ts";

const group = z.object({
  faculty: z.number().int(),
  id: z.number().int(),
  course: z.number().int(),
  name: z.string().min(1),
});
export const meRouter = router({
  get: authedProcedure.query(({ ctx }) => ({
    id: ctx.user.id,
    email: ctx.user.email,
    name: ctx.user.displayName,
    group:
      ctx.user.groupId !== null
        ? {
            faculty: ctx.user.groupFaculty!,
            id: ctx.user.groupId,
            course: ctx.user.groupCourse!,
            name: ctx.user.groupName!,
          }
        : null,
  })),
  setGroup: authedProcedure
    .input(z.object({ group }))
    .mutation(async ({ ctx, input }) => {
      await ctx.repositories.accounts.setGroup(ctx.user.id, input.group);
      return { ok: true };
    }),
});
