import { api } from "@/shared/lib/server-api"
import { queryOptions } from "@tanstack/react-query"
import { useState } from "react"
import { useResourceQuery } from "@/shared/hooks/use-resource-query"
import type { TeacherFields } from "../lib/teachers"
import { useTeacherActions } from "./use-teacher-actions"

export function useTeachers() {
  const query = useResourceQuery(teachersQuery)
  const actions = useTeacherActions()
  const [adding, setAdding] = useState(false)
  async function addTeacher(fields: TeacherFields) { await actions.save({ id: crypto.randomUUID(), ...fields }); setAdding(false) }
  return { teachers: query.data ?? [], adding, setAdding, addTeacher, pending: actions.pending }
}

export const teachersQuery = queryOptions({ queryKey: ["teachers"] as const, queryFn: async ({ signal }) => (await api.teachers.list.query(undefined, { signal })).map(row => ({ id: row.id, name: row.fullName, notes: row.notes, contacts: { email: row.email ?? "" } })) })
