import type { Note } from "@/shared/types/types"
export function newNote(projectId?: string): Note & { projectId?: string } {
  const now = new Date().toISOString()
  return { id: crypto.randomUUID(), title: "", body: "", createdAt: now, projectId }
}
