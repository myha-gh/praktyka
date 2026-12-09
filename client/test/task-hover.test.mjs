import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { test } from "node:test"
import { compile } from "@tailwindcss/node"

const chromePath = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

test("task row clears pointer focus highlighting while preserving keyboard access", { timeout: 15000 }, async () => {
  const profile = await mkdtemp(join(tmpdir(), "task-hover-"))
  const chrome = spawn(chromePath, ["--headless", "--no-sandbox", "--remote-debugging-pipe", `--user-data-dir=${profile}`, "about:blank"], {
    stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"],
  })
  const pending = new Map()
  let sequence = 0
  let buffer = ""
  chrome.stdio[4].on("data", chunk => {
    buffer += chunk.toString()
    let end
    while ((end = buffer.indexOf("\0")) >= 0) {
      const message = JSON.parse(buffer.slice(0, end))
      buffer = buffer.slice(end + 1)
      const request = pending.get(message.id)
      if (request) {
        pending.delete(message.id)
        if (message.error) request.reject(new Error(message.error.message))
        else request.resolve(message.result)
      }
    }
  })
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++sequence
    pending.set(id, { resolve, reject })
    chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0")
  })
  try {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true })
    const command = (method, params) => send(method, params, sessionId)
    const evaluate = async expression => {
      const { result, exceptionDetails } = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })
      assert.equal(exceptionDetails, undefined)
      return result.value
    }
    const sources = await Promise.all([
      "../src/features/project/components/task-list.tsx",
      "../src/features/project/components/task-status-menu.tsx",
      "../src/features/project/components/task-delete-action.tsx",
      "../src/features/project/components/task-due-menu.tsx",
    ].map(path => readFile(new URL(path, import.meta.url), "utf8")))
    const classes = hook => sources.flatMap(source => [...source.matchAll(/className="([^"]*)"/g)])
      .map(match => match[1]).find(value => value.split(/\s+/).includes(hook))
    const row = classes("task-list-entry")
    const status = classes("task-status-trigger")
    const title = classes("task-title-button")
    const deletion = classes("task-delete-action")
    const compiler = await compile(await readFile(new URL("../src/index.css", import.meta.url), "utf8"), {
      base: fileURLToPath(new URL("../src/", import.meta.url)),
      onDependency() {},
    })
    const styles = compiler.build(sources.flatMap(source => [...source.matchAll(/className="([^"]*)"/g)])
      .flatMap(match => match[1].split(/\s+/)))
    await command("Emulation.setEmulatedMedia", { features: [{ name: "hover", value: "hover" }] })
    await evaluate(`document.body.innerHTML = ${JSON.stringify(`<style>
      ${styles}
      :root { --sidebar-accent: rgb(33, 33, 36); }
      body { margin: 0; }
      .task-list-entry { width: 500px; height: 100px; }
    </style><ul><li class="${row}"><button class="${status}">Status</button><button class="${title}">Task</button><div class="${deletion}"><button>Delete</button></div></li></ul>`)}`)
    const state = () => evaluate(`(() => {
      const row = document.querySelector('.task-list-entry');
      return { background: getComputedStyle(row).backgroundColor, hovered: row.matches(':hover'),
        focused: row.matches(':focus-within'), keyboard: !!row.querySelector(':focus-visible'),
        deleteOpacity: getComputedStyle(row.querySelector('.task-delete-action')).opacity };
    })()`)
    const move = (x, y) => command("Input.dispatchMouseEvent", { type: "mouseMoved", x, y })
    const clickStatus = async () => {
      const { x, y } = await evaluate(`(() => { const r = document.querySelector('.task-status-trigger').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`)
      await move(x, y)
      await command("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 })
      await command("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 })
    }
    await clickStatus()
    assert.equal((await state()).background, "rgb(33, 33, 36)", "hover still highlights the row")
    await move(700, 400)
    let current = await state()
    assert.equal(current.hovered, false)
    assert.equal(current.focused, true, "moving the pointer preserves control focus")
    assert.equal(current.keyboard, false)
    assert.equal(current.background, "rgba(0, 0, 0, 0)", "a clicked row must clear its highlight after the pointer leaves")
    await evaluate("new Promise(resolve => setTimeout(resolve, 150))")
    assert.equal((await state()).deleteOpacity, "0", "pointer focus must not leave the delete action visible")
    await command("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 })
    await command("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 })
    current = await state()
    assert.equal(current.keyboard, true)
    assert.equal(current.background, "rgb(33, 33, 36)", "keyboard focus still highlights the row")
    await evaluate("new Promise(resolve => setTimeout(resolve, 150))")
    assert.equal((await state()).deleteOpacity, "1", "keyboard users can discover the delete action")
    await evaluate(`document.querySelector('.task-status-trigger').focus(); document.activeElement.blur();
      document.querySelector('.task-delete-action button').dataset.deletePending = '';`)
    await evaluate("new Promise(resolve => setTimeout(resolve, 150))")
    assert.equal((await state()).deleteOpacity, "1", "pending deletion stays visible when the row loses focus")

    const due = classes("task-due-trigger")
    await evaluate(`document.querySelector('.task-list-entry').innerHTML = ${JSON.stringify(
      `<div class="task-row-title"><button class="${status}">Status</button><button class="${title}">Task</button></div><div class="task-row-date"><button class="${due}">Date</button></div><div class="${deletion}"><button>Delete</button></div>`
    )}`)
    for (const [width, lastColumn] of [[1200, "32px"], [800, "32px"], [390, "44px"]]) {
      await command("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: false })
      const columns = await evaluate("getComputedStyle(document.querySelector('.task-list-entry')).gridTemplateColumns.split(' ')")
      assert.equal(columns.at(-1), lastColumn, `task actions keep their column at ${width}px`)
    }
    await command("Emulation.setTouchEmulationEnabled", { enabled: true })
    assert.equal(await evaluate("matchMedia('(pointer: coarse)').matches"), true)
    const touchSize = await evaluate(`(() => {
      const status = getComputedStyle(document.querySelector('.task-status-trigger'));
      const due = getComputedStyle(document.querySelector('.task-due-trigger'));
      return [status.minHeight, status.minWidth, due.minHeight];
    })()`)
    assert.deepEqual(touchSize, ["44px", "44px", "44px"])

  } finally {
    chrome.kill()
    await new Promise(resolve => chrome.once("exit", resolve))
    await rm(profile, { recursive: true, force: true, maxRetries: 3 })
  }
})
