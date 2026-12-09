import { Draggable } from "@fullcalendar/interaction"

export function createCalendarTaskDraggable(element: HTMLElement) {
  const draggable = new Draggable(element, {
    itemSelector: ".calendar-task-card",
    eventData: card => ({ title: card.dataset.title, duration: "01:00", create: false }),
  })
  draggable.dragging.emitter.on("pointerdown", (event: { isTouch: boolean }) => {
    if (!event.isTouch) draggable.dragging.delay = null
  })
  return draggable
}
