import { useProjects } from "./use-projects"
import { useMemo } from "react"
import { queryOptions, useMutation } from "@tanstack/react-query"
import { useRecordPending, useResourceQuery } from "@/shared/hooks/use-resource-query"
import { recordMutationOptions } from "@/shared/lib/optimistic-record"
import { api, type RouterInputs } from "@/shared/lib/server-api"
import { formatDue } from "../lib/task-dates"
import type { Task } from "@/shared/types/types"

export function useTasks() {
  const query = useResourceQuery(tasksQuery)
  const projects = useProjects()
  const data = useMemo(() => {
    const titles = new Map(projects.data?.map(project => [project.id, project.title]))
    return query.data?.map(task => ({ ...task, projectTitle: titles.get(task.projectId) ?? task.projectTitle }))
  }, [query.data, projects.data])
  return { ...query, data }
}
export function useTaskActions(id?: string) {
  const create = useMutation(recordMutationOptions<Task, RouterInputs["tasks"]["create"], { id: string }>("tasks", value => api.tasks.create.mutate(value), value => ({ ...value, note: value.note ?? "", date: formatDue(value.due || undefined) })))
  const update = useMutation(recordMutationOptions<Task, RouterInputs["tasks"]["update"], { id: string }>("tasks", value => api.tasks.update.mutate(value), (value, previous) => {
    if (!previous) return undefined
    const next = { ...previous, ...value.changes, title: value.changes.title ?? previous.title }
    if (value.changes.due !== undefined) { next.date = formatDue(value.changes.due || undefined); if (!value.changes.due) delete next.due }
    return next
  }))
  const remove = useMutation(recordMutationOptions<Task, RouterInputs["tasks"]["delete"], { ok: boolean }>("tasks", value => api.tasks.delete.mutate(value), () => undefined, ["calendar"]))
  return { create: create.mutateAsync, update: update.mutateAsync, remove: remove.mutateAsync, pending: useRecordPending("tasks", id) }
}

export const tasksQuery = queryOptions({ queryKey: ["tasks"] as const, queryFn: async ({ signal }) => (await api.tasks.list.query(undefined, { signal })).map(task => ({ ...task, date: formatDue(task.due) })) })
