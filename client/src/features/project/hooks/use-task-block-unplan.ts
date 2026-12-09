import { useEffect, useRef } from "react"
import type { EventDragStartArg, EventDragStopArg } from "@fullcalendar/interaction"
import { dropPoint, pointInPanel } from "../lib/unplan-task-block"

export function useTaskBlockUnplan(onRemoved: () => void, remove: (id: string) => Promise<unknown>) {
  const cleanup = useRef<() => void>(() => {})
  const dragging = useRef<string | null>(null)
  useEffect(() => () => cleanup.current(), [])

  function start({ event }: EventDragStartArg) {
    cleanup.current()
    dragging.current = null
    const panel = document.getElementById("calendar-task-panel")
    if (!event.extendedProps.task || !panel || panel.hidden || !panel.getClientRects().length) return
    dragging.current = event.id
    panel.dataset.blockDropReady = ""
    const controller = new AbortController()
    function move(event: MouseEvent | TouchEvent) {
      panel!.toggleAttribute("data-block-drop-over", pointInPanel(dropPoint(event), panel!.getBoundingClientRect()))
    }
    document.addEventListener("mousemove", move, { passive: true, signal: controller.signal })
    document.addEventListener("touchmove", move, { passive: true, signal: controller.signal })
    cleanup.current = () => {
      controller.abort()
      panel.removeAttribute("data-block-drop-ready")
      panel.removeAttribute("data-block-drop-over")
    }
  }

  function stop({ event, jsEvent }: EventDragStopArg) {
    const panel = document.getElementById("calendar-task-panel")
    const overPanel = panel && !panel.hidden && panel.getClientRects().length && pointInPanel(dropPoint(jsEvent), panel.getBoundingClientRect())
    const shouldRemove = dragging.current === event.id && overPanel
    dragging.current = null
    cleanup.current()
    if (!shouldRemove) return
    void remove(event.id).then(() => { event.remove(); onRemoved() }).catch(() => {});
  }

  return { start, stop }
}
