import { useNavigate } from "@tanstack/react-router"
import { newNote } from "@/shared/lib/note-storage"
import { noteLink } from "@/shared/lib/note-links"
import { useNoteActions, useNotesQuery } from "./use-note-actions"

export function useNotes(projectIds: readonly (string | undefined)[]) {
  const query = useNotesQuery()
  const actions = useNoteActions()
  const navigate = useNavigate()
  return {
    notes: (query.data ?? []).filter(note => projectIds.includes(note.projectId)), pending: actions.pending, loading: query.isPending,
    addNote: async (projectId?: string) => {
      const note = newNote(projectId)
      try { await actions.save(note); await navigate(noteLink(note.id)) } catch {   }
    },
    deleteNote: (note: { id: string }) => actions.remove({ id: note.id }),
  }
}
