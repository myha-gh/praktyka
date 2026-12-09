import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement, type ReactNode } from "react"
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import AssignmentPicker from "../src/features/project/components/assignment-picker"
import { useClassroomImport } from "../src/features/project/hooks/use-classroom-import"
import { queryClient } from "../src/shared/lib/query-client"
import { ok, projectId, seedResources, settleWrites } from "./resource-fixture"
import type { ClassroomItem } from "../src/features/project/lib/classroom-types"

const originalFetch = globalThis.fetch
const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children)
afterEach(async () => { cleanup(); await settleWrites(); queryClient.clear(); globalThis.fetch = originalFetch })
const items: ClassroomItem[] = [
  { id: "course:one", title: "First assignment", url: "https://classroom.google.com/one" },
  { id: "course:two", title: "Second assignment", url: "https://classroom.google.com/two" },
]

test("TC-009a FR-09 (+) picker imports only explicitly selected Classroom assignments", () => {
  let imported: ClassroomItem[] | undefined
  const picker = render(createElement(AssignmentPicker, { courses: [{ course: { id: "course", name: "Course" }, items }], onImport(value) { imported = value } }))
  fireEvent.click(picker.getByRole("button", { name: /^Course,/ }))
  assert.equal(imported, undefined)
  assert.equal(picker.getAllByRole("checkbox").length, 3)
  fireEvent.click(picker.getByRole("checkbox", { name: "Second assignment" }))
  fireEvent.click(picker.getByRole("button", { name: "Далі — до списку курсів" }))
  assert.equal(imported, undefined)
  fireEvent.click(picker.getByRole("button", { name: "Створити копії вибраних завдань (1)" }))
  assert.deepEqual(imported, [items[0]])
})

test("TC-009b FR-09 (+) import creates ordinary task copies with source titles and links", async () => {
  seedResources()
  const calls: { path: string; input: unknown }[] = []
  globalThis.fetch = async (input, options) => {
    const body = JSON.parse(options!.body as string)
    calls.push({ path: String(input), input: body })
    return ok({ ids: body.tasks.map((task: { id: string }) => task.id) })
  }
  const hook = renderHook(() => useClassroomImport(), { wrapper })
  assert.equal(calls.length, 0)
  await act(async () => { await hook.result.current.mutateAsync({ projectId, items }) })
  assert.equal(calls.length, 1)
  assert.ok(calls[0].path.endsWith("tasks.createMany"))
  const body = calls[0].input as { projectId: string; tasks: { id: string; title: string; note: string; status: string }[] }
  assert.equal(body.projectId, projectId)
  assert.deepEqual(body.tasks.map(task => ({ ...task, id: "local" })), items.map(item => ({ id: "local", title: item.title, note: item.url, status: "todo" })))
})
