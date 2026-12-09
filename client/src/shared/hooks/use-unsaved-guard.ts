import { useState } from "react"

export function useUnsavedGuard() {
  const [open, setOpen] = useState(false)
  const [dirty, setDirty] = useState(false)

  function changeOpen(value: boolean) {
    if (!value && dirty && !window.confirm("Відкинути незбережені зміни завдання?")) return
    setDirty(false)
    setOpen(value)
  }

  return { open, setOpen, setDirty, changeOpen }
}
