import { eq } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { projects } from "../db/schema.ts"
import type { Project, ProjectInput, ProjectRepository } from "./contracts.ts"
import { requireProject, visibleProjects } from "./project-access.ts"

export class DrizzleProjectRepository implements ProjectRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async list(): Promise<Project[]> {
    return (await visibleProjects(this.db, this.ownerId)).map(project => ({
      id: project.id, title: project.title, color: project.color ?? undefined, archived: project.archived,
    }))
  }

  async save(input: ProjectInput): Promise<{ id: string }> {
    return this.db.transaction(async tx => {
      const [existing] = await tx.select({ id: projects.id }).from(projects).where(eq(projects.id, input.id))
      const values = { title: input.title, color: input.color ?? null, archived: input.archived ?? false }
      if (existing) {
        await requireProject(tx, input.id, this.ownerId, true)
        await tx.update(projects).set(values).where(eq(projects.id, input.id))
      } else {
        await tx.insert(projects).values({ id: input.id, ownerId: this.ownerId, ...values })
      }
      return { id: input.id }
    })
  }

  async delete(id: string): Promise<void> {
    await this.db.transaction(async tx => {
      await requireProject(tx, id, this.ownerId, true)
      await tx.delete(projects).where(eq(projects.id, id))
    })
  }
}
