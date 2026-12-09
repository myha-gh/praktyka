import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement, type ComponentProps, type ReactNode } from "react"
import { act, cleanup, fireEvent, render, renderHook, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { Calendar } from "@fullcalendar/core"
import dayGridPlugin from "@fullcalendar/daygrid"
import { createCalendarTaskDraggable } from "../src/features/project/lib/calendar-task-drag"
import PomodoroSettings from "../src/features/pomodoro/components/pomodoro-settings"
import CalendarDialogs from "../src/features/project/components/calendar-dialogs"
import { useTasks } from "../src/features/project/hooks/use-tasks"
import { useProjectActions } from "../src/features/project/hooks/use-projects"
import { queryClient } from "../src/shared/lib/query-client"
import { ok, project, seedResources, settleWrites, task, waitForValue } from "./resource-fixture"

Object.assign(globalThis, {
  getComputedStyle: window.getComputedStyle,
  Element: window.Element,
  CustomEvent: window.CustomEvent,
  HTMLInputElement: window.HTMLInputElement,
  HTMLButtonElement: window.HTMLButtonElement,
  NodeFilter: window.NodeFilter,
  requestAnimationFrame: (callback: FrameRequestCallback) => setTimeout(() => callback(Date.now()), 0),
  cancelAnimationFrame: clearTimeout,
  ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
})

Object.assign(window, { requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame })

const originalFetch = globalThis.fetch
const originalWindowTimeout = window.setTimeout
const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children)
afterEach(async () => { cleanup(); window.setTimeout = originalWindowTimeout; await settleWrites(); queryClient.clear(); globalThis.fetch = originalFetch })

test("duration editing preserves every digit and saves both fields only on confirmation", async () => {
  const saves: unknown[] = []
  const settings = render(createElement(PomodoroSettings, { minutes: { focus: 25, break: 5 }, onSave: async value => { saves.push(value) } }))
  fireEvent.click(settings.getByRole("button", { name: "Налаштування Pomodoro" }))
  const focus = settings.getByRole("spinbutton", { name: "Фокус, хв" })
  const pause = settings.getByRole("spinbutton", { name: "Перерва, хв" })
  fireEvent.change(focus, { target: { value: "3" } })
  assert.deepEqual(saves, [])
  assert.equal(focus.matches(":disabled"), false)
  fireEvent.change(focus, { target: { value: "30" } })
  fireEvent.change(pause, { target: { value: "10" } })
  await act(async () => fireEvent.click(settings.getByRole("button", { name: "Зберегти" })))
  assert.deepEqual(saves, [{ focus: 30, break: 10 }])
})

test("task project names follow optimistic project renames and roll back on failure", async () => {
  seedResources([{ ...task(), projectTitle: project.title }])
  let reject!: (error: Error) => void
  globalThis.fetch = async (input, init) => {
    if (init?.method === "POST") return new Promise((_resolve, fail) => { reject = fail })
    const resource = String(input).split("/").at(-1)?.split(".")[0]
    return ok(queryClient.getQueryData([resource]) ?? [])
  }
  const hook = renderHook(() => ({ tasks: useTasks(), projects: useProjectActions(project.id) }), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = hook.result.current.projects.save({ ...project, title: "Нова назва" }).catch(error => error) })
  await act(async () => { await waitForValue(() => !!reject) })
  try {
    await waitFor(() => assert.equal(hook.result.current.tasks.data?.[0].projectTitle, "Нова назва"))
  } finally {
    await act(async () => { reject(new Error("Offline")); await saving })
  }
  await waitFor(() => assert.equal(hook.result.current.tasks.data?.[0].projectTitle, project.title))
})

test("ordinary event details expose cancellable deletion without deleting timetable lessons", async () => {
  const originalTimeout = window.setTimeout
  window.setTimeout = (handler, delay, ...args) => originalTimeout(handler, delay === 1000 ? 1 : delay, ...args)
  let removals = 0
  const calendar = new Calendar(document.createElement("div"), { plugins: [dayGridPlugin], initialView: "dayGridMonth" })
  const event = { id: "qa-event", title: "QA event", start: "2026-12-10T09:00:00", end: "2026-12-10T10:00:00", className: "custom-event" }
  const selected = calendar.addEvent(event)
  assert.ok(selected)
  const props: ComponentProps<typeof CalendarDialogs> = {
    draft: null, closeDraft() {}, async saveEvent() {}, taskDraft: null, closeTaskDraft() {}, async saveTaskBlock() {},
    selected, closeSelected() {}, selectedEventPending: false, selectedEvent: { ...event, editable: true }, async updateTaskBlock() {}, async removeSelectedEvent() { removals++ },
    openSelectedTask: undefined, async saveMeetingLink() {}, selectedSubject: undefined, selectedSubjectCount: 0,
    async hideSubject() {}, taskDetails: undefined, closeTaskDetails() {},
  }
  const dialog = render(createElement(CalendarDialogs, props))
  fireEvent.click(dialog.getByRole("button", { name: "Видалити подію" }))
  fireEvent.click(dialog.getByRole("button", { name: /Скасувати видалення/ }))
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 10)) })
  assert.equal(removals, 0)
  fireEvent.click(dialog.getByRole("button", { name: "Видалити подію" }))
  await waitFor(() => assert.equal(removals, 1))
  window.setTimeout = originalTimeout
  dialog.rerender(createElement(CalendarDialogs, { ...props, selectedSubject: "Предмет", selectedEvent: { ...event, id: "pnu-lesson", editable: true } }))
  assert.equal(dialog.queryByRole("button", { name: "Видалити подію" }), null)
  calendar.destroy()
})


test("calendar task mouse drags start before delayed timers can cancel a quick drop", () => {
  const panel = document.createElement("div")
  const card = document.createElement("div")
  card.className = "calendar-task-card"
  card.dataset.title = "Task"
  panel.append(card)
  document.body.append(panel)
  const draggable = createCalendarTaskDraggable(panel)
  try {
    fireEvent.mouseDown(card, { button: 0, clientX: 900, clientY: 100 })
    assert.equal(draggable.dragging.isDragging, false)
    fireEvent.mouseMove(document, { clientX: 901, clientY: 100 })
    assert.equal(draggable.dragging.isDragging, false)
    fireEvent.mouseMove(document, { clientX: 300, clientY: 150 })
    assert.equal(draggable.dragging.isDragging, true)
  } finally {
    fireEvent.mouseUp(document, { clientX: 300, clientY: 150 })
    draggable.destroy()
    panel.remove()
  }
})


test("calendar task touch input keeps the long-press delay", () => {
  const panel = document.createElement("div")
  const card = document.createElement("div")
  card.className = "calendar-task-card"
  panel.append(card)
  document.body.append(panel)
  const draggable = createCalendarTaskDraggable(panel)
  try {
    fireEvent.touchStart(card, { touches: [{ pageX: 900, pageY: 100 }] })
    assert.ok(draggable.dragging.delay && draggable.dragging.delay > 0)
    fireEvent.touchMove(card, { touches: [{ pageX: 300, pageY: 150 }] })
    assert.equal(draggable.dragging.isDragging, false)
  } finally {
    fireEvent.touchEnd(card, { touches: [] })
    draggable.destroy()
    panel.remove()
  }
})

test("failed duration saves retain drafts and allow retry", async () => {
  let attempts = 0
  const settings = render(createElement(PomodoroSettings, {
    minutes: { focus: 25, break: 5 },
    onSave: async () => { if (++attempts === 1) throw new Error("Save failed") },
  }))
  fireEvent.click(settings.getByRole("button", { name: "Налаштування Pomodoro" }))
  const focus = settings.getByRole("spinbutton", { name: "Фокус, хв" }) as HTMLInputElement
  fireEvent.change(focus, { target: { value: "30" } })
  await act(async () => fireEvent.click(settings.getByRole("button", { name: "Зберегти" })))
  assert.equal(settings.getByRole("alert").textContent, "Save failed")
  assert.equal(focus.value, "30")
  assert.equal(focus.disabled, false)
  await act(async () => fireEvent.click(settings.getByRole("button", { name: "Зберегти" })))
  assert.equal(attempts, 2)
  assert.equal(settings.queryByRole("spinbutton", { name: "Фокус, хв" }), null)
})
