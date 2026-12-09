import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import type { Task, TaskStatus } from "@/shared/types/types";
import { isStatus } from "@/features/project/lib/task-status";

const DRAG_THRESHOLD = 5;
const TOUCH_HOLD_MS = 250;

type DragState = { key: string; x: number; y: number; over: TaskStatus | null };

function laneAt(x: number, y: number) {
  const lane = document
    .elementsFromPoint(x, y)
    .find((element): element is HTMLElement => element instanceof HTMLElement && element.dataset.laneStatus !== undefined);
  const status = lane?.dataset.laneStatus;
  return isStatus(status) ? status : null;
}

export function useTaskDrag(onMove?: (task: Task, status: TaskStatus) => void) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const suppressClick = useRef(false);
  const stop = useRef<() => void>(undefined);

  useEffect(() => () => stop.current?.(), []);

  function onPointerDown(event: PointerEvent<HTMLElement>, task: Task) {
    if (!onMove || !event.isPrimary || event.button !== 0) return;
    stop.current?.();
    const key = task.id;
    const { pointerId, clientX: startX, clientY: startY } = event;
    const touch = event.pointerType === "touch";
    let active = false;
    const holdTimer = touch ? window.setTimeout(activate, TOUCH_HOLD_MS) : undefined;

    function activate() {
      active = true;
      setDrag({ key, x: 0, y: 0, over: task.status });
    }

    function onPointerMove(move: globalThis.PointerEvent) {
      if (move.pointerId !== pointerId) return;
      const x = move.clientX - startX;
      const y = move.clientY - startY;
      if (!active) {
        if (Math.hypot(x, y) < DRAG_THRESHOLD) return;
        if (touch) return cleanup();
        activate();
      }
      setDrag({ key, x, y, over: laneAt(move.clientX, move.clientY) });
    }

    function onPointerUp(up: globalThis.PointerEvent) {
      if (up.pointerId !== pointerId) return;
      if (active) {
        suppressClick.current = true;
        window.setTimeout(() => (suppressClick.current = false));
        const status = laneAt(up.clientX, up.clientY);
        if (status !== null && status !== task.status) onMove?.(task, status);
      }
      cleanup();
    }

    function onTouchMove(touchMove: TouchEvent) {
      if (active) touchMove.preventDefault();
    }

    function onKeyDown(keyDown: KeyboardEvent) {
      if (keyDown.key === "Escape") cleanup();
    }

    function cleanup() {
      window.clearTimeout(holdTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", cleanup);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      stop.current = undefined;
      setDrag(null);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", cleanup);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    stop.current = cleanup;
  }

  function onClickCapture(event: MouseEvent) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return { drag, onPointerDown, onClickCapture };
}
