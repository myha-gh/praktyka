import { queryClient } from "./query-client"

export function recordMutationOptions<T extends { id: string }, V extends { id: string }, R>(
  resource: string,
  mutationFn: (input: V) => Promise<R>,
  optimistic: (input: V, previous: T | undefined) => T | undefined,
  invalidate: string[] = [],
) {
  const queryKey = [resource]
  const mutationKey = [resource, "write"]
  return {
    mutationKey, mutationFn,
    onMutate: async (input: V) => {
      const writes = queryClient.getMutationCache().findAll({ mutationKey, status: "pending" })
        .filter(mutation => (mutation.state.variables as V).id === input.id)
      if (writes[0]?.state.variables !== input) throw new Error("Цей запис уже зберігається. Зачекайте завершення.")
      await queryClient.cancelQueries({ queryKey })
      const items = queryClient.getQueryData<T[]>(queryKey) ?? []
      const previous = items.find(item => item.id === input.id)
      const value = optimistic(input, previous)
      queryClient.setQueryData<T[]>(queryKey, current => {
        const list = current ?? []
        return value ? previous ? list.map(item => item.id === input.id ? value : item) : [...list, value] : list.filter(item => item.id !== input.id)
      })
      return { previous, index: items.findIndex(item => item.id === input.id), session: queryClient.getQueryData<{ profile: object }>(["session"])?.profile }
    },
    onError: (_error: Error, input: V, context: { previous: T | undefined; index: number; session: object | undefined } | undefined) => {
      if (!context || context.session !== queryClient.getQueryData<{ profile: object }>(["session"])?.profile) return
      queryClient.setQueryData<T[]>(queryKey, current => {
        const list = (current ?? []).filter(item => item.id !== input.id)
        if (context.previous) list.splice(Math.max(0, Math.min(context.index, list.length)), 0, context.previous)
        return list
      })
    },
    onSettled: async (_data: R | undefined, _error: Error | null, _input: V, context: { session: object | undefined } | undefined) => {
      if (!context || context.session !== queryClient.getQueryData<{ profile: object }>(["session"])?.profile) return
      if (queryClient.isMutating({ mutationKey }) === 1) await queryClient.invalidateQueries({ queryKey })
      for (const related of invalidate) await queryClient.invalidateQueries({ queryKey: [related] })
    },
  }
}
