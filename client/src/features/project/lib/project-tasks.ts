import type { Task } from "@/shared/types/types"

export function effectiveDue(task: Task) { return task.due }
export function displayDate(task: Task) { return task.date }
