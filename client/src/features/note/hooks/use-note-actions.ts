import { useMutation } from "@tanstack/react-query"
import { useRecordPending, useResourceQuery } from "@/shared/hooks/use-resource-query"
import { notesQuery } from "@/shared/lib/data-queries"
import { recordMutationOptions } from "@/shared/lib/optimistic-record"
import { api, type RouterInputs } from "@/shared/lib/server-api"

export type SavedNote = RouterInputs["notes"]["save"]
export function useNotesQuery() { return useResourceQuery(notesQuery) }
export function useNoteActions(id?: string) {
  const save = useMutation(recordMutationOptions<SavedNote, SavedNote, SavedNote>("notes", value => api.notes.save.mutate(value), value => value))
  const remove = useMutation(recordMutationOptions<SavedNote, { id: string }, { ok: boolean }>("notes", value => api.notes.delete.mutate(value), () => undefined))
  return { save: save.mutateAsync, remove: remove.mutateAsync, pending: useRecordPending("notes", id) }
}
