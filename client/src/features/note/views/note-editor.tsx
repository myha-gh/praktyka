import { useBlocker } from "@tanstack/react-router"
import H1 from "@/shared/components/typography/h1"
import P from "@/shared/components/typography/p"
import { Button } from "@/shared/components/ui/button"
import type { Note, NoteContent } from "@/shared/types/types"
import { useNoteAutosave } from "../hooks/use-note-autosave"

export default function NoteEditor({ note, onSave }: { note: Note; onSave: (value: NoteContent) => Promise<unknown> }) {
  const { draft, change, pending, dirty, error, flush, retry } = useNoteAutosave(note, onSave)
  useBlocker({ shouldBlockFn: () => dirty && !window.confirm("Є незбережені зміни нотатки. Залишити сторінку?"), enableBeforeUnload: () => dirty })
  return <div className="grid">
    <H1><input className="w-full bg-transparent [font:inherit] tracking-[inherit] min-w-0 max-w-full max-[767px]:text-base" aria-label="Назва нотатки" placeholder="Без назви"
      value={draft.title} maxLength={150} autoFocus={!note.title && !note.body} onBlur={flush}
      onChange={event => change({ ...draft, title: event.target.value })} /></H1>
    <textarea className="min-h-[45svh] w-full resize-y bg-transparent leading-[1.65] min-w-0 max-w-full max-[767px]:text-base" aria-label="Текст нотатки" placeholder="Почніть писати…"
      value={draft.body} onBlur={flush} onChange={event => change({ ...draft, body: event.target.value })} />
    <P role="status" variant="muted" className="text-xs">{pending ? "Збереження…" : dirty ? "Є незбережені зміни" : "Збережено"}</P>
    {error && <div className="flex flex-wrap items-center gap-2"><P role="alert" variant="error">{error}</P><Button size="sm" variant="outline" disabled={pending} onClick={retry}>Спробувати ще раз</Button></div>}
  </div>
}
