import { useMutation } from "@tanstack/react-query"
import { useRecordPending, useResourceQuery } from "@/shared/hooks/use-resource-query"
import { projectsQuery } from "@/shared/lib/data-queries"
import { recordMutationOptions } from "@/shared/lib/optimistic-record"
import { api, type RouterInputs } from "@/shared/lib/server-api"
import type { Project } from "@/shared/types/types"

export function useProjects() { return useResourceQuery(projectsQuery) }
export function useProjectActions(id?: string) {
  const save = useMutation(recordMutationOptions<Project, RouterInputs["projects"]["save"], { id: string }>("projects", value => api.projects.save.mutate(value), value => value))
  const remove = useMutation(recordMutationOptions<Project, { id: string }, { ok: boolean }>("projects", value => api.projects.delete.mutate(value), () => undefined, ["tasks", "notes", "calendar"]))
  return { save: save.mutateAsync, remove: remove.mutateAsync, pending: useRecordPending("projects", id) }
}
