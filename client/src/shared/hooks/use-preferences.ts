import { useMutation } from "@tanstack/react-query"
import { useResourceQuery } from "./use-resource-query"
import { preferencesQuery } from "@/shared/lib/data-queries"
import { api, type RouterInputs } from "@/shared/lib/server-api"
import { queryClient } from "@/shared/lib/query-client"

export function usePreferences() { return useResourceQuery(preferencesQuery) }
export function useSavePreferences() {
  return useMutation({ mutationKey: ["preferences", "write"],
    mutationFn: (value: RouterInputs["preferences"]["patch"]) => api.preferences.patch.mutate(value),
    onMutate: async value => {
      if (queryClient.isMutating({ mutationKey: ["preferences", "write"] }) > 1) throw new Error("Налаштування вже зберігаються.")
      await queryClient.cancelQueries({ queryKey: ["preferences"] })
      const previous = queryClient.getQueryData<RouterInputs["preferences"]["patch"]>(["preferences"])
      queryClient.setQueryData(["preferences"], { ...previous, ...value })
      return { previous, session: queryClient.getQueryData<{ profile: object }>(["session"])?.profile }
    },
    onError: (_error, _value, context) => { if (context?.session === queryClient.getQueryData<{ profile: object }>(["session"])?.profile) queryClient.setQueryData(["preferences"], context?.previous) },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["preferences"] }),
  })
}
