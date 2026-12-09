import P from "@/shared/components/typography/p";
import { useId, useState, type SubmitEvent } from "react"
import { Settings2 } from "lucide-react"
import IconAction from "@/shared/components/icon-action"
import { Popover } from "radix-ui"
import { Input } from "@/shared/components/ui/input"
import { Button } from "@/shared/components/ui/button"
import type { Durations } from "@/shared/types/types"
import { maxMinutes, modes, validMinutes } from "@/features/pomodoro/lib/pomodoro-timer"

export default function PomodoroSettings({ minutes, onSave }: { minutes: Durations; onSave: (minutes: Durations) => Promise<void> }) {
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ focus: String(minutes.focus), break: String(minutes.break) })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = { focus: Number(draft.focus), break: Number(draft.break) }
    if (!modes.every(item => validMinutes(next[item.id]))) return setError(`Вкажіть ціле число від 1 до ${maxMinutes} хвилин.`)
    if (saving) return
    setSaving(true)
    try { await onSave(next); setError(""); setOpen(false) }
    catch (error) { setError(error instanceof Error ? error.message : "Не вдалося зберегти налаштування.") }
    finally { setSaving(false) }
  }

  return (
    <Popover.Root open={open} onOpenChange={value => { if (saving) return; setOpen(value); setError(""); if (value) setDraft({ focus: String(minutes.focus), break: String(minutes.break) }) }}>
      <Popover.Trigger asChild>
        <IconAction label="Налаштування Pomodoro"><Settings2 /></IconAction>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="pomodoro-settings-popover z-70 grid gap-3 w-75 max-w-[calc(100vw-24px)] max-h-(--radix-popover-content-available-height) overflow-y-auto p-4 border border-border rounded-[10px] bg-card shadow-[0_8px_25px_#0006] [&_h2]:text-sm [&>p]:text-muted-foreground [&>p]:text-xs [&>p]:leading-normal [&_label]:text-[13px]" side="top" align="end" sideOffset={12} collisionPadding={12}
          aria-labelledby={titleId}>
          {open && (
            <form onSubmit={submit} className="pomodoro-settings grid gap-3.5 [&_label]:grid [&_label]:gap-2">
              <h2 id={titleId} className="text-sm font-semibold">Налаштування Pomodoro</h2>
              <div className="pomodoro-settings-fields grid grid-cols-2 gap-3">
                {modes.map(item => (
                  <label key={item.id}>{item.label}, хв
                    <Input disabled={saving} type="number" name={item.id} min={1} max={maxMinutes} step={1} required value={draft[item.id]}
                      onChange={event => setDraft(current => ({ ...current, [item.id]: event.target.value }))} />
                  </label>
                ))}
              </div>
              {error && <P role="alert" variant="error">{error}</P>}
              <Button type="submit" disabled={saving}>{saving ? "Збереження…" : "Зберегти"}</Button>
            </form>
          )}
          <Popover.Arrow className="pomodoro-settings-arrow fill-card" width={12} height={6} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
