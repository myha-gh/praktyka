import { useEffect, useRef, useState } from "react"
import { isCommandShortcut } from "@/features/cmdk/lib/command-shortcut"

export function useCommandMenu() {
  const [open, setOpen] = useState(false)
  const previousFocus = useRef<HTMLElement | null>(null)

  function changeOpen(value: boolean) {
    if (value) previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setOpen(value)
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!isCommandShortcut(event)) return
      event.preventDefault()
      setOpen(current => {
        if (!current) previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        return !current
      })
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return { open, changeOpen, previousFocus }
}
