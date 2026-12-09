import type { Project, Task } from "@/shared/types/types"
export function hasDeletedTaskReference(event: unknown, projects: Project[], tasks: Task[]): boolean {
  if (!event || typeof event !== "object" || !("task" in event)) return false
  const ref = event.task
  if (!ref || typeof ref !== "object" || !("projectId" in ref) || !("taskId" in ref)) return false
  return !projects.some(p => p.id === ref.projectId) || !tasks.some(t => t.id === ref.taskId && t.projectId === ref.projectId)
}
