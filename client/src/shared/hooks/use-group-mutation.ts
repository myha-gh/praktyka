import { useMutation } from "@tanstack/react-query"
import { api, type RouterInputs } from "@/shared/lib/server-api"
import { queryClient } from "@/shared/lib/query-client"
import { sessionQuery } from "@/shared/lib/data-queries"

export function useGroupMutation() {
  return useMutation({ mutationKey: ["group", "write"], mutationFn: (group: RouterInputs["me"]["setGroup"]["group"]) => api.me.setGroup.mutate({ group }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: sessionQuery.queryKey })
      const previous = queryClient.getQueryData(sessionQuery.queryKey)
      return { previous }
    },
    onSuccess: (_data, group, context) => { const current = queryClient.getQueryData(sessionQuery.queryKey); if (current && current.profile === context?.previous?.profile) queryClient.setQueryData(sessionQuery.queryKey, { ...current, group }) },
    onSettled: () => queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey }),
  })
}
