import { errorMessage } from "@/shared/lib/errors";
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { formText } from "@/shared/lib/forms"
import type { ProjectValues } from "@/shared/types/types"
import ProjectColorPicker from "./project-color-picker"

export default function ProjectForm({ defaultTitle, initialColor, submitLabel, secondaryLabel, onSave }: {
  defaultTitle?: string
  initialColor: string
  submitLabel: string
  secondaryLabel?: string
  onSave: (values: ProjectValues, secondary: boolean) => Promise<string | void>
}) {
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const title = formText(fields, "title").trim()
    const secondary = event.nativeEvent.submitter?.getAttribute("value") === "secondary"
    if (!title) return setError("Введіть назву проекту.")
    setSaving(true)
    try { setError(await onSave({ title, color: formText(fields, "color") }, secondary) ?? "") }
    catch (error) { setError(errorMessage(error, "Не вдалося зберегти проект.")) }
    finally { setSaving(false) }
  }

  return (
    <form className="project-form grid gap-3.5 [&_label]:grid [&_label]:gap-2 [&_.project-color-picker]:flex [&_.project-color-picker]:flex-wrap [&_.project-color-picker]:items-center [&_.project-color-picker]:gap-2.25" onSubmit={submit}><fieldset disabled={saving} className="contents">
      <label>Назва<Input name="title" required defaultValue={defaultTitle} maxLength={120} /></label>
      <ProjectColorPicker initialColor={initialColor} />
      {error && <P role="alert" variant="error">{error}</P>}
      <div className="project-form-actions flex flex-wrap justify-end gap-2 max-[767px]:[&>button]:max-w-full max-[767px]:[&>button]:whitespace-normal max-[767px]:[&>button]:h-auto">
        {secondaryLabel && <Button type="submit" variant="outline" value="secondary">{secondaryLabel}</Button>}
        <Button type="submit">{saving ? "Збереження…" : submitLabel}</Button>
      </div>
    </fieldset></form>
  )
}
