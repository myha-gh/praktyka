import { useIsMutating, useQuery, type UseQueryOptions } from "@tanstack/react-query"

export function useResourceQuery<T, K extends readonly [string]>(options: UseQueryOptions<T, Error, T, K>) {
  const saving = useIsMutating({ mutationKey: [options.queryKey[0], "write"] })
  return useQuery({ ...options, enabled: saving === 0, refetchInterval: 30_000 })
}
export function useRecordPending(resource: string, id?: string) {
  return useIsMutating({ mutationKey: [resource, "write"], predicate: mutation => !id || (mutation.state.variables as { id?: string } | undefined)?.id === id }) > 0
}
