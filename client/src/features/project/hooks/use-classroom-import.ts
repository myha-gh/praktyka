import { useMutation } from "@tanstack/react-query"
import { api } from "@/shared/lib/server-api"
import { queryClient } from "@/shared/lib/query-client"
import { classroomTask } from "../lib/classroom-task"
import type { ClassroomItem } from "../lib/classroom-types"

export function useClassroomImport() {
  return useMutation({
    mutationKey: ["tasks", "write"],
    mutationFn: ({ projectId, items }: { projectId: string; items: ClassroomItem[] }) =>
      api.tasks.createMany.mutate({ projectId, tasks: items.map(classroomTask) }),
    onMutate: () => ({ profile: queryClient.getQueryData<{ profile: object }>(["session"])?.profile }),
    onSettled: async (_data, _error, _input, context) => {
      if (context?.profile && context.profile === queryClient.getQueryData<{ profile: object }>(["session"])?.profile) {
        await queryClient.invalidateQueries({ queryKey: ["tasks"] })
      }
    },
  })
}
