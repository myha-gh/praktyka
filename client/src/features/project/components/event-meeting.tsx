import { errorMessage } from "@/shared/lib/errors"
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react"
import { Video } from "lucide-react"
import { Button } from "@/shared/components/ui/button"
import MeetingLinkInput from "./meeting-link-input"
import { formText } from "@/shared/lib/forms"
import { meetingLink } from "@/features/project/lib/calendar-events"

export default function EventMeeting({ url, onSave }: { url?: string; onSave: (link?: string) => Promise<unknown> }) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = formText(new FormData(event.currentTarget), "meetingLink").trim()
    const link = meetingLink(value)
    if (value && !link) return setError("Введіть дійсне посилання на онлайн-пару.")
    setSaving(true)
    try { await onSave(link); setError(""); setEditing(false) }
    catch (error) { setError(errorMessage(error, "Не вдалося зберегти посилання.")) }
    finally { setSaving(false) }
  }

  if (editing) {
    return (
      <form className="calendar-form grid gap-3 [&_label]:grid [&_label]:gap-1.5 [&_textarea]:w-full [&_textarea]:resize-y [&_textarea]:border [&_textarea]:border-border [&_textarea]:rounded-md [&_textarea]:px-3 [&_textarea]:py-1.5" onSubmit={submit}><fieldset disabled={saving} className="contents">
        <MeetingLinkInput defaultValue={url} />
        {error && <P role="alert" variant="error">{error}</P>}
        <div className="calendar-form-actions flex justify-end gap-2 max-[767px]:flex-wrap max-[767px]:[&>button]:max-w-full max-[767px]:[&>button]:whitespace-normal max-[767px]:[&>button]:h-auto">
          <Button type="button" variant="outline" onClick={() => { setError(""); setEditing(false) }}>Скасувати</Button>
          <Button type="submit">{saving ? "Збереження…" : "Зберегти"}</Button>
        </div>
      </fieldset></form>
    )
  }

  return (
    <div className="calendar-form-actions calendar-meeting-actions flex flex-wrap justify-start gap-2 max-[767px]:[&>button]:max-w-full max-[767px]:[&>button]:whitespace-normal max-[767px]:[&>button]:h-auto">
      {url && (
        <Button asChild size="sm">
          <a href={url} target="_blank" rel="noreferrer"><Video />Приєднатися до пари</a>
        </Button>
      )}
      <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
        {url ? "Змінити посилання" : "Додати посилання на онлайн-пару"}
      </Button>
    </div>
  )
}
