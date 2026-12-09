import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement, type ReactNode } from "react"
import { act, cleanup, render, renderHook, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import TaskList from "../src/features/project/components/task-list"
import TaskBoard from "../src/features/project/components/task-board"
import { useCalendar } from "../src/features/project/hooks/use-calendar"
import { SessionContext } from "../src/shared/contexts/workspace-context"
import { syncPnuData } from "../src/shared/lib/pnu-schedule"
import { pnuSemester } from "../src/shared/lib/pnu-source"
import { queryClient } from "../src/shared/lib/query-client"
import { seedResources, settleWrites, task } from "./resource-fixture"
const originalFetch = globalThis.fetch
const group = { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" }
const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, createElement(SessionContext.Provider, { value: { profile: null, group, signOut: async () => {} } }, children))
afterEach(async () => { cleanup(); await settleWrites(); queryClient.clear(); globalThis.fetch = originalFetch })

test("TC-006 FR-06 (+) list and Kanban show identical tasks in their three status columns without mutation", () => {
  const tasks = ["todo", "inProgress", "done"].map((status, i) => ({ ...task(`task-${i}`), title: `Робота ${i}`, status })) as ReturnType<typeof task>[]
  seedResources(tasks)
  const before = structuredClone(tasks)
  const view = render(createElement(TaskList, { tasks, onSelect() {} }), { wrapper })
  for (const item of tasks) assert.ok(view.getByRole("button", { name: item.title }))
  view.rerender(createElement(TaskBoard, { tasks, onSelect() {} }))
  assert.equal(view.container.querySelectorAll("[data-lane-status]").length, 3)
  for (const item of tasks) {
    const card = view.getByRole("button", { name: item.title })
    assert.equal(card.closest("[data-lane-status]")?.getAttribute("data-lane-status"), item.status)
  }
  view.rerender(createElement(TaskList, { tasks, onSelect() {} }))
  for (const item of tasks) assert.ok(view.getByRole("button", { name: item.title }))
  assert.deepEqual(tasks, before)
  assert.deepEqual(queryClient.getQueryData(["tasks"]), before)
})

test("TC-008b FR-08 (+) selected group schedule hides and restores a subject without modifying source lessons", async () => {
  seedResources()
  const lessons = [{ date: "2026-12-10", number: 1, start: "09:00", end: "10:20", subject: "Математика", type: "Л" }, { date: "2026-12-10", number: 2, start: "10:35", end: "11:55", subject: "Програмування", type: "Лаб" }]
  queryClient.setQueryData(["pnu-groups", pnuSemester], [group])
  queryClient.setQueryData(["pnu-schedule", pnuSemester, "3/1203"], lessons)
  await syncPnuData(group)
  const hook = renderHook(() => useCalendar(), { wrapper })
  assert.deepEqual(hook.result.current.weekProps.events.map(item => item.title), lessons.map(item => item.subject))
  await act(async () => { await hook.result.current.dialogs.hideSubject("Математика") })
  await waitFor(() => assert.deepEqual(hook.result.current.weekProps.events.map(item => item.title), ["Програмування"]))
  act(() => { queryClient.setQueryData(["preferences"], { hiddenSubjects: [] }) })
  await waitFor(() => assert.equal(hook.result.current.weekProps.events.length, 2))
  assert.deepEqual(queryClient.getQueryData(["pnu-schedule", pnuSemester, "3/1203"]), lessons)
})
