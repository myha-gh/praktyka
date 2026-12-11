import { and, eq } from "drizzle-orm"
import type { Db, Tx } from "../db/client.ts"
import { projects } from "../db/schema.ts"
import { RepositoryError } from "./repository-error.ts"

export async function requireProject(db: Db | Tx, projectId: string, ownerId: string, lock = false) {
  const query = db.select().from(projects).where(and(
    eq(projects.id, projectId), eq(projects.ownerId, ownerId),
  ))
  const [project] = lock ? await query.for("update") : await query
  if (!project) throw new RepositoryError("NOT_FOUND", "Проект не знайдено.")
  return project
}

export async function visibleProjects(db: Db | Tx, ownerId: string) {
  return db.select().from(projects).where(eq(projects.ownerId, ownerId))
}
