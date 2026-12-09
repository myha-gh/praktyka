import type { Project, Task, TaskDraft } from "@/shared/types/types"
import { formatDue } from "@/features/project/lib/task-dates"
import { isStatus } from "@/features/project/lib/task-status"

function isCalendarDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
}

export function taskDraftError(draft: TaskDraft): string | undefined {
  const title = draft.title.trim()
  if (!title) return "Введіть назву завдання."
  if (!isStatus(draft.status)) return "Оберіть статус завдання."
  if (draft.note.length > 20002) return "Нотатки мають містити до 20 002 символів."
  if (draft.dueDate && !isCalendarDate(draft.dueDate)) return "Оберіть коректну дату."
}

function draftFields(draft: TaskDraft) {
  return {
    title: draft.title.trim(), note: draft.note.trim(), status: draft.status,
  }
}

export function taskDraftFields(draft: TaskDraft) {
  const error = taskDraftError(draft)
  if (error) throw new Error(error)
  const fields = draftFields(draft)
  return { ...fields, ...dueChanges(draft.dueDate) }
}
export function dueChanges(dueDate: string) {
  return { due: dueDate }
}
export function newTask(project: Project, draft: TaskDraft): Task & { projectId: string } {
  return { id: crypto.randomUUID(), projectId: project.id, ...taskDraftFields(draft), date: formatDue(draft.dueDate || undefined), createdAt: new Date().toISOString() }
}
