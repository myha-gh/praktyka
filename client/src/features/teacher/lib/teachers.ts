import { formText } from "@/shared/lib/forms"
import type { Teacher } from "@/shared/types/types"


export type TeacherFields = Omit<Teacher, "id">

export function teacherFields(form: FormData): TeacherFields {
  return {
    name: formText(form, "name").trim(),
    notes: formText(form, "notes").trim(),
    contacts: { email: formText(form, "email").trim() },
  }
}
