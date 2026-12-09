import { inArray } from "drizzle-orm"
import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { projectAccess } from "./access.ts"
import { taskFields } from "./resource-fields.ts"
import type { Db, Tx } from "../db/client.ts"
import { tasks } from "../db/schema.ts"
import { visibleProjects } from "./project-records.ts"

export async function listTaskRecords(db: Db | Tx, userId: string) {
  const projects = await visibleProjects(db, userId)
  if (!projects.length) return []
  const rows = await db.select().from(tasks).where(inArray(tasks.projectId, projects.map(p => p.id))).orderBy(tasks.createdAt)
  return rows.map(task => ({
    id: task.id, projectId: task.projectId, projectTitle: projects.find(p => p.id === task.projectId)!.title,
    title: task.title, note: task.note, status: task.status,
    due: task.dueAt?.toISOString().slice(0, 10), createdAt: task.createdAt.toISOString(),
  }))
}

export async function createTaskRecords(tx: Tx, userId: string, projectId: string, items: Omit<z.infer<typeof taskFields>, "projectId">[]) {
  const { project } = await projectAccess(tx, projectId, userId, { lock: true })
  if (project.archived) throw new TRPCError({ code: "BAD_REQUEST", message: "Проект архівовано." })
  await tx.insert(tasks).values(items.map(item => ({
    id: item.id, projectId, title: item.title, note: item.note ?? "", status: item.status,
    dueAt: item.due ? new Date(item.due) : null,
  })))
}
