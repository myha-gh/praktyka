import { errorMessage } from "@/shared/lib/errors"
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { defaultBlockEnd, localDateTime, validBlockRange } from "@/features/project/lib/task-scheduling"
import TimeField from "./time-field"

export default function TimeBlockForm({ start, end = defaultBlockEnd(start), onSave, onCancel, onRemove, onOpenTask }: {
  start: Date
  end?: Date
  onSave: (start: Date, end: Date) => Promise<unknown>
  onCancel: () => void
  onRemove?: () => Promise<unknown>
  onOpenTask?: () => void
}) {
  const [startValue, setStart] = useState(() => localDateTime(start))
  const [endValue, setEnd] = useState(() => localDateTime(end))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const from = new Date(startValue)
    const to = new Date(endValue)
    if (!validBlockRange(from, to)) return setError("Тривалість блоку має бути щонайменше 15 хвилин.")
    setSaving(true)
    try { await onSave(from, to) }
    catch (error) { setError(errorMessage(error, "Не вдалося зберегти блок.")) }
    finally { setSaving(false) }
  }

  return (
    <form className="calendar-form grid gap-3 [&_label]:grid [&_label]:gap-1.5 [&_textarea]:w-full [&_textarea]:resize-y [&_textarea]:border [&_textarea]:border-border [&_textarea]:rounded-md [&_textarea]:px-3 [&_textarea]:py-1.5" onSubmit={submit}><fieldset disabled={saving} className="contents">
      <div className="calendar-form-times grid grid-cols-2 gap-3 max-[767px]:grid-cols-[minmax(0,1fr)]">
        <label>Дата початку<Input type="date" required value={startValue.slice(0, 10)} onChange={event => setStart(`${event.target.value}T${startValue.slice(11)}`)} /></label>
        <label>Дата завершення<Input type="date" required value={endValue.slice(0, 10)} onChange={event => setEnd(`${event.target.value}T${endValue.slice(11)}`)} /></label>
        <TimeField name="start" label="Початок" value={startValue.slice(11, 16)} onChange={value => setStart(`${startValue.slice(0, 10)}T${value}:00`)} />
        <TimeField name="end" label="Завершення" value={endValue.slice(11, 16)} onChange={value => setEnd(`${endValue.slice(0, 10)}T${value}:00`)} />
      </div>
      {onOpenTask && <Button type="button" variant="outline" onClick={onOpenTask}>Відкрити завдання</Button>}
      {onRemove && <Button type="button" variant="ghost" className="calendar-remove-block justify-self-start text-(--destructive)" onClick={() => { setSaving(true); void onRemove().catch(error => setError(errorMessage(error, "Не вдалося прибрати блок."))).finally(() => setSaving(false)) }}>Прибрати з календаря</Button>}
      {error && <P role="alert" variant="error">{error}</P>}
      <div className="calendar-form-actions flex justify-end gap-2 max-[767px]:flex-wrap max-[767px]:[&>button]:max-w-full max-[767px]:[&>button]:whitespace-normal max-[767px]:[&>button]:h-auto">
        <Button type="button" variant="outline" onClick={onCancel}>Скасувати</Button>
        <Button type="submit">{saving ? "Збереження…" : "Зберегти"}</Button>
      </div>
    </fieldset></form>
  )
}
