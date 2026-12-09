export function dropPoint(event: MouseEvent | TouchEvent) {
  return "changedTouches" in event ? event.changedTouches[0] : event
}

export function pointInPanel(point: { clientX: number; clientY: number } | undefined, rect: Pick<DOMRect, "left" | "right" | "top" | "bottom">) {
  return !!point && point.clientX >= rect.left && point.clientX < rect.right && point.clientY >= rect.top && point.clientY < rect.bottom
}
