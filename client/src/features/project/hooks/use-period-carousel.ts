import { useCallback, useEffect, useRef, type RefObject } from "react"

const settleDelay = 140

export function usePeriodCarousel(
  scroller: RefObject<HTMLElement | null>,
  { onShift, onResize }: { onShift: (direction: 1 | -1) => void, onResize: () => void },
) {
  const pending = useRef(0)
  const pendingLeft = useRef(0)
  const ready = useRef(false)
  const cellObserver = useRef<ResizeObserver>(null)
  const observedCell = useRef<HTMLElement>(null)
  const cellWidth = useRef(0)
  const shift = useRef(onShift)
  const resized = useRef(onResize)
  const trackWidth = useRef(0)
  useEffect(() => {
    shift.current = onShift
    resized.current = onResize
  })

  const measure = useCallback(() => {
    const el = scroller.current
    const cells = el?.querySelectorAll<HTMLElement>(".fc-col-header-cell")
    if (!el || !cells || cells.length < 3) return null
    const periodDays = cells.length / 3
    const first = cells[0].getBoundingClientRect().left
    return {
      el,
      firstCell: cells[0],
      axis: first - el.getBoundingClientRect().left + el.scrollLeft,
      panel: cells[periodDays].getBoundingClientRect().left - first,
    }
  }, [scroller])

  const layout = useCallback(() => {
    const box = measure()
    if (!box) return null
    box.el.style.setProperty("--calendar-axis", `${box.axis}px`)
    box.el.style.setProperty("--calendar-scrollbar", `${box.el.offsetHeight - box.el.clientHeight}px`)
    box.el.style.setProperty("--calendar-view", `${box.el.clientWidth}px`)
    const width = box.el.firstElementChild?.getBoundingClientRect().width ?? 0
    if (width !== trackWidth.current) {
      trackWidth.current = width
      resized.current()
    }
    return measure()
  }, [measure])

  const recenter = useCallback(function recenter(attempt = 0) {
    const box = layout()
    if (!box) {
      if (attempt < 10) requestAnimationFrame(() => recenter(attempt + 1))
      return
    }
    ready.current = true
    if (observedCell.current !== box.firstCell) {
      observedCell.current = box.firstCell
      cellWidth.current = box.firstCell.offsetWidth
      cellObserver.current ??= new ResizeObserver(([entry]) => {
        const width = (entry.target as HTMLElement).offsetWidth
        if (width === cellWidth.current) return
        cellWidth.current = width
        if (!pending.current) recenter()
      })
      cellObserver.current.disconnect()
      cellObserver.current.observe(box.firstCell)
    }
    if (pending.current) {
      box.el.scrollLeft = pendingLeft.current - pending.current * box.panel
      pending.current = 0
      return
    }
    box.el.scrollLeft = box.panel
  }, [layout])

  const step = useCallback((direction: 1 | -1) => {
    const box = measure()
    if (!box || pending.current) return
    box.el.scrollTo({ left: box.panel * (1 + direction), behavior: "smooth" })
  }, [measure])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let timer: ReturnType<typeof setTimeout> | undefined

    function settle() {
      clearTimeout(timer)
      const box = measure()
      if (!box || pending.current || !ready.current) return
      const position = box.el.scrollLeft / box.panel
      const direction = position < 0.5 ? -1 : position > 1.5 ? 1 : 0
      if (!direction) return
      pending.current = direction
      pendingLeft.current = box.el.scrollLeft
      shift.current(direction)
    }

    let wheelLock = 0
    function onWheel(event: WheelEvent) {
      const delta = event.deltaX || (event.shiftKey ? event.deltaY : 0)
      if (!delta || event.ctrlKey) return
      if (!event.shiftKey && event.deltaMode === WheelEvent.DOM_DELTA_PIXEL) return
      if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      if (event.timeStamp < wheelLock) return
      wheelLock = event.timeStamp + 350
      step(delta > 0 ? 1 : -1)
    }

    function onScroll() {
      if ("onscrollend" in window) return
      clearTimeout(timer)
      timer = setTimeout(settle, settleDelay)
    }

    const resize = new ResizeObserver(() => { if (!pending.current) recenter() })
    resize.observe(el)
    el.addEventListener("scroll", onScroll, { passive: true })
    el.addEventListener("scrollend", settle)
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      cellObserver.current?.disconnect()
      el.removeEventListener("wheel", onWheel)
      clearTimeout(timer)
      resize.disconnect()
      el.removeEventListener("scroll", onScroll)
      el.removeEventListener("scrollend", settle)
    }
  }, [scroller, measure, recenter, step])

  return { recenter, step }
}
