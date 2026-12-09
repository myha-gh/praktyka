import { queryOptions } from "@tanstack/react-query"
import { api, isUnauthorizedServerError } from "./server-api"
import { clearSession } from "./query-client"
import { sortByCreatedAt } from "./creation-order"

export const projectsQuery = queryOptions({ queryKey: ["projects"] as const, queryFn: ({ signal }) => api.projects.list.query(undefined, { signal }) })
export const notesQuery = queryOptions({ queryKey: ["notes"] as const, queryFn: async ({ signal }) => sortByCreatedAt(await api.notes.list.query(undefined, { signal })) })
export const preferencesQuery = queryOptions({ queryKey: ["preferences"] as const, queryFn: ({ signal }) => api.preferences.get.query(undefined, { signal }) })
export const sessionQuery = queryOptions({ queryKey: ["session"] as const, queryFn: async ({ signal }) => {
  try {
    const me = await api.me.get.query(undefined, { signal })
    return { profile: { id: me.id, name: me.name, email: me.email }, group: me.group }
  } catch (error) { if (isUnauthorizedServerError(error)) { clearSession(false); return null } throw error }
} })
