import { errorMessage } from "@/shared/lib/errors"
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { formText } from "@/shared/lib/forms"
import type { CalendarEvent, EventDraft } from "@/shared/types/types"
import { meetingLink } from "@/features/project/lib/calendar-events"
import MeetingLinkInput from "./meeting-link-input"
import TimeField from "./time-field"

type SaveEvent = (event: CalendarEvent, date: string, startTime: string) => Promise<unknown>

export default function EventForm({ draft, onSave, onCancel }: { draft: EventDraft; onSave: SaveEvent; onCancel: () => void }) {
  const [date, setDate] = useState(draft.date)
  const [endDate, setEndDate] = useState(draft.endDate)
  const [allDay, setAllDay] = useState(false)
  const [startTime, setStartTime] = useState(draft.startTime ?? "09:00")
  const [endTime, setEndTime] = useState(draft.endTime ?? "10:00")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const title = formText(data, "title").trim()
    const startTime = formText(data, "start")
    const start = `${date}T${startTime}`
    const end = `${endDate ?? date}T${formText(data, "end")}`
    const linkValue = formText(data, "meetingLink").trim()
    const link = meetingLink(linkValue)

    function fail(field: string, message: string) {
      setError(message)
      form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus()
    }

    if (!title) return fail("title", "Введіть назву події.")
    if (!allDay && end <= start) return fail("end", "Завершення має бути пізніше за початок.")
    if (linkValue && !link) return fail("meetingLink", "Введіть дійсне посилання на онлайн-пару.")

    setSaving(true)
    try { await onSave({
      id: crypto.randomUUID(),
      title,
      allDay,
      start: allDay ? date : start,
      end: allDay ? undefined : end,
      description: formText(data, "description").trim(),
      meetingLink: link,
      className: "custom-event",
    }, date, startTime)
    } catch (error) { setError(errorMessage(error, "Не вдалося зберегти подію.")) }
    finally { setSaving(false) }
  }

  return (
    <form className="calendar-form grid gap-3 [&_label]:grid [&_label]:gap-1.5 [&_textarea]:w-full [&_textarea]:resize-y [&_textarea]:border [&_textarea]:border-border [&_textarea]:rounded-md [&_textarea]:px-3 [&_textarea]:py-1.5" onSubmit={submit}><fieldset disabled={saving} className="contents">
      <label>Назва<Input name="title" required maxLength={120} /></label>
      <div className="calendar-form-times grid grid-cols-2 gap-3 max-[767px]:grid-cols-[minmax(0,1fr)]">
        <label>{allDay ? "Дата" : "Дата початку"}<Input type="date" value={date} onChange={event => setDate(event.target.value)} required /></label>
        {!allDay && <label>Дата завершення<Input type="date" value={endDate ?? date} onChange={event => setEndDate(event.target.value)} required /></label>}
      </div>
      <label className="calendar-checkbox flex! items-center gap-2!">
        <input type="checkbox" checked={allDay} onChange={event => setAllDay(event.target.checked)} />
        Увесь день
      </label>
      {!allDay && (
        <div className="calendar-form-times grid grid-cols-2 gap-3 max-[767px]:grid-cols-[minmax(0,1fr)]">
          <TimeField name="start" label="Початок" value={startTime} onChange={setStartTime} />
          <TimeField name="end" label="Завершення" value={endTime} onChange={setEndTime} />
        </div>
      )}
      <label>Опис <textarea className="min-w-0 max-w-full max-[767px]:text-base" name="description" rows={2} maxLength={1000} /></label>
      <MeetingLinkInput />
      {error && <P role="alert" variant="error">{error}</P>}
      <div className="calendar-form-actions flex justify-end gap-2 max-[767px]:flex-wrap max-[767px]:[&>button]:max-w-full max-[767px]:[&>button]:whitespace-normal max-[767px]:[&>button]:h-auto">
        <Button type="button" variant="outline" onClick={onCancel}>Скасувати</Button>
        <Button type="submit">{saving ? "Збереження…" : "Зберегти"}</Button>
      </div>
    </fieldset></form>
  )
}
