import "./dom"
import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { act, cleanup, renderHook } from "@testing-library/react"
import { useNoteAutosave } from "../src/features/note/hooks/use-note-autosave"
import type { NoteContent } from "../src/shared/types/types"

afterEach(cleanup)
const initial = { title: "Note", body: "" }

test("autosave waits 500 ms after the last edit and coalesces keystrokes", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] })
  const writes: NoteContent[] = []
  const hook = renderHook(() => useNoteAutosave(initial, async value => { writes.push(value) }))
  act(() => hook.result.current.change({ ...initial, body: "a" }))
  await act(async () => t.mock.timers.tick(400))
  assert.equal(writes.length, 0)
  act(() => hook.result.current.change({ ...initial, body: "abc" }))
  await act(async () => t.mock.timers.tick(499))
  assert.equal(writes.length, 0)
  await act(async () => t.mock.timers.tick(1))
  assert.deepEqual(writes, [{ ...initial, body: "abc" }])
  assert.equal(hook.result.current.dirty, false)
})

test("blur flushes immediately, and typing during a save preserves the newer draft", async () => {
  const writes: NoteContent[] = [], completions: (() => void)[] = []
  const hook = renderHook(() => useNoteAutosave(initial, value => { writes.push(value); return new Promise<void>(resolve => completions.push(resolve)) }))
  act(() => { hook.result.current.change({ ...initial, body: "First" }); hook.result.current.flush() })
  assert.equal(writes.length, 1)
  assert.equal(hook.result.current.pending, true)
  act(() => { hook.result.current.change({ ...initial, body: "Latest" }); hook.result.current.flush() })
  assert.equal(writes.length, 1)
  await act(async () => completions[0]())
  assert.equal(writes.length, 2)
  assert.equal(writes[1].body, "Latest")
  await act(async () => completions[1]())
  assert.equal(hook.result.current.dirty, false)
})

test("a failed save retains the draft and retries the latest text", async () => {
  let attempts = 0
  const writes: NoteContent[] = []
  const hook = renderHook(() => useNoteAutosave(initial, async value => { attempts++; if (attempts === 1) throw new Error("Unavailable"); writes.push(value) }))
  await act(async () => { hook.result.current.change({ ...initial, body: "Keep me" }); hook.result.current.flush() })
  assert.equal(hook.result.current.error, "Unavailable")
  assert.equal(hook.result.current.draft.body, "Keep me")
  assert.equal(hook.result.current.dirty, true)
  await act(async () => hook.result.current.retry())
  assert.deepEqual(writes, [{ ...initial, body: "Keep me" }])
  assert.equal(hook.result.current.error, "")
})
