import { TRPCError } from "@trpc/server"
import { and, eq } from "drizzle-orm"
import type { Db, Tx } from "../db/client.ts"
import { projects } from "../db/schema.ts"

export type Project = typeof projects.$inferSelect

export async function projectAccess(
  db: Db | Tx,
  projectId: string,
  userId: string,
  { lock = false }: { lock?: boolean } = {},
): Promise<{ project: Project }> {
  const query = db.select().from(projects).where(and(
    eq(projects.id, projectId), eq(projects.ownerId, userId),
  ))
  const [project] = lock ? await query.for("update") : await query
  if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Проект не знайдено." })
  return { project }
}
