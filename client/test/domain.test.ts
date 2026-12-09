import assert from "node:assert/strict"
import { test } from "node:test"
import { taskDraftError, taskDraftFields, newTask } from "../src/features/project/lib/task-editing"
import { effectiveDue } from "../src/features/project/lib/project-tasks"
import { hasDeletedTaskReference } from "../src/features/project/lib/project-storage"
import { newNote } from "../src/shared/lib/note-storage"
import { noteLink } from "../src/shared/lib/note-links"
import { sortByCreatedAt } from "../src/shared/lib/creation-order"
import type { TaskDraft } from "../src/shared/types/types"
const project = { id: "project", title: "Проект" }
const draft: TaskDraft = { title: "Завдання", note: "Нотатки", dueDate: "2026-12-10", status: "todo" }

test("task validation rejects empty titles and invalid calendar dates", () => {
  assert.equal(taskDraftError(draft), undefined)
  assert.ok(taskDraftError({ ...draft, title: " " }))
  assert.ok(taskDraftError({ ...draft, dueDate: "2026-02-31" }))
})
test("new tasks belong to their project and use the draft fields", () => {
  const task = newTask(project, draft)
  assert.equal(task.projectId, project.id)
  assert.equal(task.title, draft.title)
  assert.equal(task.status, draft.status)
})
test("tasks copied from Classroom have an editable title, notes, and ordinary deadline", () => {
  const task = newTask(project, { ...draft, title: "Copied title", note: "https://classroom.google.com/work", dueDate: "" })
  const changed = { ...task, ...taskDraftFields({ ...draft, status: "done" }) }
  assert.equal(changed.title, draft.title)
  assert.equal(changed.note, draft.note)
  assert.equal(changed.status, "done")
  assert.equal(effectiveDue(changed), draft.dueDate)
})
test("calendar references are checked against explicit project and task data", () => {
  const task = newTask(project, draft), event = { task: { projectId: project.id, taskId: task.id } }
  assert.equal(hasDeletedTaskReference(event, [project], [task]), false)
  assert.equal(hasDeletedTaskReference(event, [project], []), true)
  assert.equal(hasDeletedTaskReference(event, [], [task]), true)
})
test("note routes use their id, and creation order is independent of later edits", () => {
  const note = newNote(project.id)
  assert.ok(note.createdAt)
  assert.deepEqual(noteLink(note.id), { to: "/notes/$noteId", params: { noteId: note.id } })
  const items = [{ ...note, id: "second", createdAt: "2026-12-02T10:00:00Z" }, { ...note, id: "first", createdAt: "2026-12-01T10:00:00Z", body: "Edited later" }]
  assert.deepEqual(sortByCreatedAt(items).map(item => item.id), ["first", "second"])
})
