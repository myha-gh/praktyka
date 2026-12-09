import { useMutation } from "@tanstack/react-query"
import { useRecordPending } from "@/shared/hooks/use-resource-query"
import { recordMutationOptions } from "@/shared/lib/optimistic-record"
import { api } from "@/shared/lib/server-api"
import type { Teacher } from "@/shared/types/types"

export function useTeacherActions(id?: string) {
  const save = useMutation(recordMutationOptions("teachers", (teacher: Teacher) => api.teachers.save.mutate({ id: teacher.id, fullName: teacher.name, notes: teacher.notes, email: teacher.contacts.email || null }), (teacher: Teacher) => teacher))
  const remove = useMutation(recordMutationOptions<Teacher, { id: string }, { deleted: boolean }>("teachers", value => api.teachers.delete.mutate(value), () => undefined))
  return { save: save.mutateAsync, remove: remove.mutateAsync, pending: useRecordPending("teachers", id) }
}
