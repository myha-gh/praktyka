import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement, type ReactNode } from "react"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "../src/shared/lib/query-client"
import TaskEditor from "../src/features/project/components/task-editor"
import TaskDetails from "../src/features/project/components/task-details"
import { seedResources, task } from "./resource-fixture"
import type { TaskDraft } from "../src/shared/types/types"

Object.assign(globalThis, { HTMLFormElement: window.HTMLFormElement, HTMLSelectElement: window.HTMLSelectElement, HTMLInputElement: window.HTMLInputElement, DocumentFragment: window.DocumentFragment, Event: window.Event, CustomEvent: window.CustomEvent, getComputedStyle: window.getComputedStyle })

const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children)
afterEach(() => { cleanup(); queryClient.clear() })

test("imported tasks keep editable user notes and an editable title", async () => {
  seedResources()
  const imported = { ...task(), note: "https://classroom.google.com/work" }
  let saved: TaskDraft | undefined
  const form = render(createElement(TaskEditor, { task: imported, onSave: async draft => { saved = draft }, onCancel() {}, onDirtyChange() {} }), { wrapper })
  const title = form.getByRole("textbox", { name: "Назва" }) as HTMLInputElement
  assert.equal(title.readOnly, false)
  fireEvent.change(title, { target: { value: "My own title" } })
  const notes = form.getByRole("textbox", { name: "Нотатки" })
  fireEvent.change(notes, { target: { value: "My personal notes" } })
  await act(async () => fireEvent.submit(title.closest("form")!))
  assert.equal(saved?.note, "My personal notes")
  assert.equal(saved?.title, "My own title")
  assert.equal(form.queryByText("Історія"), null)
  assert.equal(form.queryByRole("textbox", { name: "Опис" }), null)
})

test("task details display user notes without a history timeline", () => {
  seedResources()
  const details = render(createElement(TaskDetails, { task: { ...task(), note: "Only my notes" } }), { wrapper })
  assert.ok(details.getByText("Only my notes"))
  assert.equal(details.queryByText(/Історія|Створено завдання|Імпортовано з Classroom/), null)
})
