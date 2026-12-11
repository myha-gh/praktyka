import { and, eq, inArray } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { tasks } from "../db/schema.ts"
import type { Task, TaskChanges, TaskInput, TaskRepository } from "./contracts.ts"
import { requireProject, visibleProjects } from "./project-access.ts"
import { RepositoryError } from "./repository-error.ts"

export class DrizzleTaskRepository implements TaskRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async list(): Promise<Task[]> {
    const projects = await visibleProjects(this.db, this.ownerId)
    if (!projects.length) return []
    const rows = await this.db.select().from(tasks)
      .where(inArray(tasks.projectId, projects.map(p => p.id))).orderBy(tasks.createdAt)
    return rows.map(task => ({
      id: task.id, projectId: task.projectId, projectTitle: projects.find(p => p.id === task.projectId)!.title,
      title: task.title, note: task.note, status: task.status,
      due: task.dueAt?.toISOString().slice(0, 10), createdAt: task.createdAt.toISOString(),
    }))
  }

  async createMany(projectId: string, items: TaskInput[]): Promise<void> {
    await this.db.transaction(async tx => {
      const project = await requireProject(tx, projectId, this.ownerId, true)
      if (project.archived) throw new RepositoryError("BAD_REQUEST", "Проект архівовано.")
      await tx.insert(tasks).values(items.map(item => ({
        id: item.id, projectId, title: item.title, note: item.note ?? "", status: item.status,
        dueAt: item.due ? new Date(item.due) : null,
      })))
    })
  }

  async update(id: string, projectId: string, changes: Partial<TaskChanges>): Promise<{ id: string }> {
    return this.db.transaction(async tx => {
      const project = await requireProject(tx, projectId, this.ownerId, true)
      if (project.archived) throw new RepositoryError("BAD_REQUEST", "Проект архівовано.")
      const [row] = await tx.update(tasks).set({
        title: changes.title, note: changes.note, status: changes.status,
        ...(changes.due !== undefined ? { dueAt: changes.due ? new Date(changes.due) : null } : {}),
      }).where(and(eq(tasks.id, id), eq(tasks.projectId, projectId))).returning({ id: tasks.id })
      if (!row) throw new RepositoryError("NOT_FOUND", "Завдання не знайдено.")
      return row
    })
  }

  async delete(id: string, projectId: string): Promise<void> {
    await this.db.transaction(async tx => {
      await requireProject(tx, projectId, this.ownerId, true)
      await tx.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.projectId, projectId)))
    })
  }
}
