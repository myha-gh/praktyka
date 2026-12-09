import { queryOptions, useMutation } from "@tanstack/react-query"
import { useRecordPending, useResourceQuery } from "@/shared/hooks/use-resource-query"
import { recordMutationOptions } from "@/shared/lib/optimistic-record"
import { api, type RouterInputs } from "@/shared/lib/server-api"

export type SavedEvent = RouterInputs["calendar"]["save"]
export function useEvents() { return useResourceQuery(calendarQuery) }
export function useEventActions(id?: string) {
  const save = useMutation(recordMutationOptions<SavedEvent, SavedEvent, SavedEvent>("calendar", value => api.calendar.save.mutate(value), value => value))
  const remove = useMutation(recordMutationOptions<SavedEvent, { id: string }, { ok: boolean }>("calendar", value => api.calendar.delete.mutate(value), () => undefined))
  return { save: save.mutateAsync, remove: remove.mutateAsync, pending: useRecordPending("calendar", id) }
}

export const calendarQuery = queryOptions({ queryKey: ["calendar"] as const, queryFn: ({ signal }) => api.calendar.list.query(undefined, { signal }) })
