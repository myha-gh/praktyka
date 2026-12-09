import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { createElement } from "react"
import { act, cleanup, fireEvent, render } from "@testing-library/react"
import ProjectForm from "../src/features/project/components/project-form"

afterEach(cleanup)
test("forms stay pending until confirmed and retain their inputs on failure", async () => {
  let fail!: (error: Error) => void
  const form = render(createElement(ProjectForm, { initialColor: "mint", submitLabel: "Створити", onSave: () => new Promise<void>((_resolve, reject) => { fail = reject }) }))
  const input = form.getByRole("textbox", { name: "Назва" }) as HTMLInputElement
  fireEvent.change(input, { target: { value: "Keep my draft" } })
  await act(async () => fireEvent.submit(input.closest("form")!))
  assert.equal((form.getByRole("button", { name: "Збереження…" }) as HTMLButtonElement).matches(":disabled"), true)
  await act(async () => fail(new Error("Server unavailable")))
  assert.equal(form.getByRole("alert").textContent, "Server unavailable")
  assert.equal(input.value, "Keep my draft")
  assert.equal((form.getByRole("button", { name: "Створити" }) as HTMLButtonElement).matches(":disabled"), false)
})
