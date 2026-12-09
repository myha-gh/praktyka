import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement } from "react"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import TeacherForm from "../src/features/teacher/components/teacher-form"
import TeacherNotes from "../src/features/teacher/components/teacher-notes"
import type { TeacherFields } from "../src/features/teacher/lib/teachers"

afterEach(cleanup)

test("teacher editing saves multiline notes and preserves name and email", async () => {
  const teacher = { id: "teacher", name: "Іван Петрович", notes: "Old notes", contacts: { email: "ivan@example.com" } }
  let saved: TeacherFields | undefined
  const form = render(createElement(TeacherForm, { teacher, onSave: async fields => { saved = fields }, onCancel() {} }))
  const notes = form.getByRole("textbox", { name: "Нотатки" }) as HTMLTextAreaElement
  assert.equal(notes.value, "Old notes")
  const text = "Telegram: https://t.me/ivan\nКонсультації у вівторок"
  fireEvent.change(notes, { target: { value: text } })
  await act(async () => fireEvent.submit(notes.closest("form")!))
  assert.deepEqual(saved, { name: teacher.name, notes: text, contacts: teacher.contacts })
  assert.equal(form.queryByRole("textbox", { name: "Кафедра" }), null)
})

test("notes make web links clickable and leave other text as text", () => {
  const text = "Telegram: https://t.me/ivan\njavascript:alert(1)"
  const view = render(createElement(TeacherNotes, { notes: text }))
  const link = view.getByRole("link", { name: "https://t.me/ivan" })
  assert.equal(link.getAttribute("href"), "https://t.me/ivan")
  assert.equal(link.getAttribute("rel"), "noopener noreferrer")
  assert.equal(view.getAllByRole("link").length, 1)
  assert.equal(view.container.textContent, text)
})
