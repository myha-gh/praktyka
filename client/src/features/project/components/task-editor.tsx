import { errorMessage } from "@/shared/lib/errors"
import { useRecordPending } from "@/shared/hooks/use-resource-query"
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import ChoiceSelect from "@/shared/components/choice-select"
import { formText } from "@/shared/lib/forms"
import { isStatus, statusOptions } from "@/features/project/lib/task-status"
import { taskDraftError } from "@/features/project/lib/task-editing"
import type { Task, TaskDraft } from "@/shared/types/types"

export default function TaskEditor({ task, onSave, onCancel, onDirtyChange }: {
  task?: Task;
  onSave: (draft: TaskDraft) => Promise<unknown>;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const pending = useRecordPending("tasks", task?.id ?? "new-task")

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const status = formText(fields, "status")
    if (!isStatus(status)) { setError("Оберіть статус завдання."); return }
    const draft: TaskDraft = {
      title: formText(fields, "title"), note: formText(fields, "note"),
      dueDate: formText(fields, "dueDate"), status,
    }
    const validation = taskDraftError(draft)
    if (validation) { setError(validation); return }
    setSaving(true)
    try { await onSave(draft); onDirtyChange(false) }
    catch (error) { setError(errorMessage(error, "Не вдалося зберегти завдання. Зміни залишилися у формі.")) }
    finally { setSaving(false) }
  }

  return (
    <form className="grid gap-5 min-w-0 [&_label]:grid [&_label]:gap-2 [&_label]:min-w-0 [&_textarea]:w-full [&_textarea]:min-w-0 [&_textarea]:border [&_textarea]:border-border [&_textarea]:rounded-md [&_textarea]:bg-background [&_textarea]:px-2.5 [&_textarea]:py-2 [&_textarea]:[font:inherit] [&_textarea]:resize-y [&_textarea]:min-h-25 [&_textarea]:leading-[1.6] [&_textarea:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-ring [&_textarea:focus-visible]:outline-offset-2" onSubmit={submit} onChange={() => onDirtyChange(true)}><fieldset disabled={saving || pending} className="contents">
      <label>Назва<Input name="title" required defaultValue={task?.title} autoFocus /></label>
      <div className="grid grid-cols-2 gap-4 max-[480px]:grid-cols-1">
        <label>Статус
          <ChoiceSelect name="status" label="Статус" defaultValue={task?.status ?? "todo"}
            options={statusOptions}
            onValueChange={() => onDirtyChange(true)} />
        </label>
        <label>Дедлайн
          <Input name="dueDate" type="date" defaultValue={task?.due?.slice(0, 10) ?? ""} />
        </label>
      </div>
      <label>Нотатки<textarea className="min-w-0 max-w-full max-[767px]:text-base" name="note" rows={8} maxLength={20002} defaultValue={task?.note ?? ""} placeholder="Що потрібно зробити, деталі, посилання…" /></label>
      {error && <P role="alert" variant="error">{error}</P>}
      <div className="sticky -bottom-7 flex flex-wrap justify-end gap-2 py-4 bg-background">
        <Button type="button" variant="outline" onClick={onCancel}>Скасувати</Button>
        <Button type="submit">{saving ? "Збереження…" : task ? "Зберегти зміни" : "Створити завдання"}</Button>
      </div>
    </fieldset></form>
  )
}
