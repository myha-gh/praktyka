import { useCallback, useEffect, useRef, useState } from "react"
import type { NoteContent } from "@/shared/types/types"

export function useNoteAutosave(initial: NoteContent, onSave: (value: NoteContent) => Promise<unknown>) {
  const [draft, setDraft] = useState<NoteContent>({ title: initial.title, body: initial.body })
  const [saved, setSaved] = useState(draft)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)
  const flushRequested = useRef(false)
  const dirty = draft.title !== saved.title || draft.body !== saved.body
  const save = useCallback(async () => {
    const submitted = draft
    flushRequested.current = false
    setPending(true)
    try { await onSave(submitted); setSaved(submitted); setError("") }
    catch (error) { setError(error instanceof Error ? error.message : "Не вдалося зберегти нотатку.") }
    finally { setPending(false) }
  }, [draft, onSave])
  useEffect(() => {
    if (!dirty || pending || error) return
    if (flushRequested.current) { void save(); return }
    const timer = setTimeout(() => void save(), 500)
    return () => clearTimeout(timer)
  }, [dirty, pending, error, save, attempt])
  useEffect(() => {
    if (!dirty) return
    const preventExit = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", preventExit)
    return () => window.removeEventListener("beforeunload", preventExit)
  }, [dirty])
  function flush() { flushRequested.current = true; setAttempt(value => value + 1) }
  return { draft, pending, dirty, error, change: (value: NoteContent) => { setDraft(value); setError("") }, flush,
    retry: () => { setError(""); flush() },
  }
}
