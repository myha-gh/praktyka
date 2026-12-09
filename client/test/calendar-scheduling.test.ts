import assert from "node:assert/strict"
import { test } from "node:test"
import { createTaskBlock, defaultBlockEnd, localDateTime, retimeEvent, scheduledTaskKeys, validBlockRange } from "../src/features/project/lib/task-scheduling"
import type { Task } from "../src/shared/types/types"

const task: Task = {
  id: "task-one", projectId: "one", projectTitle: "Проект", title: "Завдання",
  note: "", date: "25 лист.", due: "2026-11-25", status: "todo",
}

test("repeated sessions preserve the task's status, deadlines and project", () => {
  const snapshot = structuredClone(task)
  const first = createTaskBlock(task, new Date(2026, 10, 23, 9, 15))
  const second = createTaskBlock(task, new Date(2026, 10, 24, 10, 30))
  assert.notEqual(first.id, second.id)
  assert.deepEqual(first.task, { projectId: "one", taskId: "task-one" })
  assert.deepEqual(second.task, first.task)
  assert.equal(first.start, "2026-11-23T09:15:00")
  assert.equal(first.end, "2026-11-23T10:15:00")
  assert.deepEqual(task, snapshot)
})

test("sessions and planned badges track distinct tasks by id", () => {
  const first = createTaskBlock(task, new Date(2026, 10, 23, 9))
  const second = createTaskBlock({ ...task, id: "task-two", projectId: "two" }, new Date(2026, 10, 23, 10))
  const keys = scheduledTaskKeys([first, second])
  assert.equal(keys.size, 2)
  assert.ok(keys.has("task-one"))
  assert.ok(keys.has("task-two"))
  assert.equal(scheduledTaskKeys([first, { ...first, id: "another-session" }]).size, 1)
})

test("a one-hour session crosses midnight without losing local dates or minutes", () => {
  const start = new Date(2026, 10, 23, 23, 45)
  const block = createTaskBlock(task, start)
  assert.equal(localDateTime(defaultBlockEnd(start)), "2026-11-24T00:45:00")
  assert.equal(block.start, "2026-11-23T23:45:00")
  assert.equal(block.end, "2026-11-24T00:45:00")
  assert.equal(block.allDay, false)
})

test("invalid, reversed and shorter-than-quarter-hour ranges are rejected", () => {
  const start = new Date(2026, 10, 23, 9)
  assert.equal(validBlockRange(start, new Date(2026, 10, 23, 9, 15)), true)
  for (const end of [new Date(NaN), new Date(2026, 10, 23, 8), new Date(2026, 10, 23, 9, 14)]) {
    assert.equal(validBlockRange(start, end), false)
    assert.throws(() => createTaskBlock(task, start, end))
  }
  assert.throws(() => createTaskBlock({ ...task, projectId: undefined }, start))
})

test("sessions coexist with ordinary events in the query cache and have no completion markers", () => {
  const block = createTaskBlock(task, new Date(2026, 10, 23, 9))
  const legacy = { id: "old", title: "Подія", start: "2026-11-23", allDay: true, className: "custom-event" }
  assert.equal(scheduledTaskKeys([legacy, block]).has(task.id), true)
  const completed = createTaskBlock({ ...task, status: "done" }, new Date(2026, 10, 23, 9))
  assert.equal(completed.title, block.title)
  assert.equal(completed.className, block.className)
  assert.equal("status" in completed, false)
})


test("resizing either edge preserves the task reference and persists the changed range", () => {
  const block = createTaskBlock(task, new Date(2026, 10, 23, 9))
  const resized = retimeEvent(block, new Date(2026, 10, 23, 8, 45), new Date(2026, 10, 23, 10, 30))
  assert.equal(resized.id, block.id)
  assert.deepEqual(resized.task, block.task)
  assert.equal(resized.start, "2026-11-23T08:45:00")
  assert.equal(resized.end, "2026-11-23T10:30:00")
  assert.equal(block.start, "2026-11-23T09:00:00")
  assert.equal(block.end, "2026-11-23T10:00:00")
  assert.deepEqual(resized.task, block.task)
})

test("a resized timetable class records a local time override and retains its meeting link", () => {
  const lesson = { id: "pnu-2026-11-23-1-0", title: "Чисельні методи", start: "2026-11-23T13:50:00", end: "2026-11-23T15:10:00", className: "lesson-event", meetingLink: "https://meet.google.com/abc-defg-hij" }
  const resized = retimeEvent(lesson, new Date(2026, 10, 23, 13, 50), new Date(2026, 10, 23, 15, 25))
  assert.equal(resized.timeOverride, true)
  assert.equal(resized.end, "2026-11-23T15:25:00")
  assert.equal(resized.meetingLink, lesson.meetingLink)
  assert.equal(resized.title, lesson.title)
})
