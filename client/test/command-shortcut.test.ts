import assert from "node:assert/strict"
import { test } from "node:test"
import { isCommandShortcut } from "../src/features/cmdk/lib/command-shortcut.ts"

function shortcut(overrides: Partial<KeyboardEvent> = {}) {
  return { code: "KeyK", key: "k", metaKey: true, ctrlKey: false, altKey: false,
    shiftKey: false, repeat: false, isComposing: false, ...overrides }
}

test("Cmd+K uses the physical key with English and Ukrainian layouts", () => {
  assert.equal(isCommandShortcut(shortcut({ key: "k" })), true)
  assert.equal(isCommandShortcut(shortcut({ key: "л" })), true)
})

test("Ctrl+K works with the Ukrainian layout", () => {
  assert.equal(isCommandShortcut(shortcut({ metaKey: false, ctrlKey: true, key: "л" })), true)
})

test("typing, other physical keys, extra modifiers, repeats and composition do not toggle the menu", () => {
  for (const overrides of [
    { metaKey: false }, { code: "KeyL", key: "k" }, { altKey: true },
    { shiftKey: true }, { repeat: true }, { isComposing: true },
  ]) assert.equal(isCommandShortcut(shortcut(overrides)), false)
})
