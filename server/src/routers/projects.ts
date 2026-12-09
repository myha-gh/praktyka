import { eq } from "drizzle-orm";
import { z } from "zod";
import { projects } from "../db/schema.ts";
import { listProjectRecords } from "../lib/project-records.ts";
import { projectAccess } from "../lib/access.ts";
import { projectFields } from "../lib/resource-fields.ts";
import { groupProcedure, router } from "../trpc.ts";

export const projectsRouter = router({
  list: groupProcedure.query(({ ctx }) =>
    listProjectRecords(ctx.db, ctx.user.id),
  ),
  save: groupProcedure.input(projectFields).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, input.id));
      const values = {
        title: input.title,
        color: input.color ?? null,
        archived: input.archived ?? false,
      };
      if (existing) {
        await projectAccess(tx, input.id, ctx.user.id, { lock: true });
        await tx.update(projects).set(values).where(eq(projects.id, input.id));
      } else
        await tx
          .insert(projects)
          .values({ id: input.id, ownerId: ctx.user.id, ...values });
      return { id: input.id };
    }),
  ),
  delete: groupProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        await projectAccess(tx, input.id, ctx.user.id, { lock: true });
        await tx.delete(projects).where(eq(projects.id, input.id));
        return { ok: true };
      }),
    ),
});
