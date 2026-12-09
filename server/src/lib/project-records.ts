import { eq } from "drizzle-orm"
import type { Db, Tx } from "../db/client.ts"
import { projects } from "../db/schema.ts"

export async function visibleProjects(db: Db | Tx, userId: string) {
  return db.select().from(projects).where(eq(projects.ownerId, userId))
}
export async function listProjectRecords(db: Db, userId: string) {
  return (await visibleProjects(db, userId)).map(project => ({ id: project.id, title: project.title, color: project.color ?? undefined, archived: project.archived }))
}
