import { useState } from "react"
import type { Teacher } from "@/shared/types/types"
import type { TeacherFields } from "../lib/teachers"
import { useTeacherActions } from "./use-teacher-actions"

export function useTeacherRow(teacher: Teacher) {
  const [editing, setEditing] = useState(false)
  const actions = useTeacherActions(teacher.id)
  async function save(fields: TeacherFields) { await actions.save({ ...teacher, ...fields }); setEditing(false) }
  return { editing, setEditing, save, remove: () => actions.remove({ id: teacher.id }), pending: actions.pending }
}
