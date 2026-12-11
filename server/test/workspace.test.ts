import { beforeAll, describe, expect, it } from "vitest"
import { id, setup } from "./setup.ts"

describe("resource records", () => {
  let env: Awaited<ReturnType<typeof setup>>
  beforeAll(async () => { env = await setup() })
  it("requires authentication and restores saved data in a new session", async () => {
    await expect((await env.anonymous()).projects.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
    const user = await env.student("workspace@example.com")
    const projectId = id(), taskId = id(), noteId = id()
    await user.api.projects.save({ id: projectId, title: "Проект" })
    await user.api.tasks.create({ id: taskId, projectId, title: "Завдання", status: "inProgress", due: "2026-12-10", note: "Нотатка" })
    await user.api.notes.save({ id: noteId, projectId, title: "Нотатка", body: "Текст" })
    await user.api.calendar.save({ id: "block", title: "Блок", className: "", start: "2026-12-07T09:00:00", end: "2026-12-07T10:00:00", task: { projectId, taskId } })
    await user.api.preferences.patch({ minutes: { focus: 40, break: 10 }, hiddenSubjects: ["Предмет"] })
    const reloaded = await env.student("workspace@example.com")
    const data = await readResources(reloaded.api)
    expect(data.projects).toEqual([expect.objectContaining({ id: projectId, title: "Проект" })])
    expect(data.tasks).toEqual([expect.objectContaining({ id: taskId, status: "inProgress", note: "Нотатка", due: "2026-12-10" })])
    expect(data.notes[0]?.body).toBe("Текст")
    expect(data.events[0]?.task).toEqual({ projectId, taskId })
    expect(data.preferences).toMatchObject({ minutes: { focus: 40, break: 10 }, hiddenSubjects: ["Предмет"] })
  })
  it("isolates accounts and rejects changes to another user's records", async () => {
    const owner = await env.student("owner-workspace@example.com"), other = await env.student("other-workspace@example.com")
    const projectId = id(), noteId = id()
    await owner.api.projects.save({ id: projectId, title: "Private" })
    await owner.api.notes.save({ id: noteId, title: "Private", body: "" })
    expect((await readResources(other.api)).projects).toHaveLength(0)
    expect((await readResources(other.api)).notes).toHaveLength(0)
    await expect(other.api.projects.save({ id: projectId, title: "Hijack" })).rejects.toBeDefined()
    await expect(other.api.notes.save({ id: noteId, title: "Hijack", body: "" })).rejects.toMatchObject({ code: "FORBIDDEN" })
    await other.api.notes.delete({ id: noteId })
    expect((await readResources(owner.api)).notes).toHaveLength(1)
  })
  it("keeps task records private across accounts", async () => {
    const owner = await env.student("private-record-owner@example.com"), other = await env.student("private-record-other@example.com")
    const projectId = id(), taskId = id()
    await owner.api.projects.save({ id: projectId, title: "Private" })
    const task = { id: taskId, projectId, title: "Private task", status: "todo" as const, date: "", color: "mint" }
    await owner.api.tasks.create(task)
    expect((await readResources(other.api)).tasks).toHaveLength(0)
    await expect(other.api.tasks.create({ ...task, status: "done" })).rejects.toMatchObject({ code: "NOT_FOUND" })
    await expect(other.api.tasks.create({ ...task, id: id() })).rejects.toMatchObject({ code: "NOT_FOUND" })
    expect((await readResources(owner.api)).tasks[0]?.status).toBe("todo")
  })
  it("distinguishes reversible archiving from deletion", async () => {
    const user = await env.student("deletion@example.com"), projectId = id()
    await user.api.projects.save({ id: projectId, title: "Archive" })
    await user.api.projects.save({ id: projectId, title: "Archive", archived: true })
    expect((await readResources(user.api)).projects[0]?.archived).toBe(true)
    await user.api.projects.save({ id: projectId, title: "Archive", archived: false })
    expect((await readResources(user.api)).projects[0]?.archived).toBe(false)
    await user.api.projects.delete({ id: projectId })
    expect((await readResources(user.api)).projects).toHaveLength(0)
    await expect(user.api.projects.save({ id: projectId, title: "Recreated" })).resolves.toEqual({ id: projectId })
  })
  it("merges preference patches and rejects invalid settings", async () => {
    const user = await env.student("preferences@example.com")
    await user.api.preferences.patch({ hiddenSubjects: ["Math"] })
    await user.api.preferences.patch({ minutes: { focus: 50, break: 15 } })
    expect((await readResources(user.api)).preferences).toMatchObject({ hiddenSubjects: ["Math"], minutes: { focus: 50, break: 15 } })
    await expect(user.api.preferences.patch({ minutes: { focus: 0, break: 15 } })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  })
})

async function readResources(api: Awaited<ReturnType<Awaited<ReturnType<typeof setup>>["student"]>>["api"]) {
  const [projects, tasks, notes, events, preferences, me] = await Promise.all([
    api.projects.list(), api.tasks.list(), api.notes.list(), api.calendar.list(), api.preferences.get(), api.me.get(),
  ])
  return { projects, tasks, notes, events, preferences, profile: { id: me.id, name: me.name, email: me.email } }
}

it("partial task updates preserve notes and unrelated fields", async () => {
  const env = await setup()
  try {
    const user = await env.student("partial@example.com"), projectId = id(), taskId = id()
    await user.api.projects.save({ id: projectId, title: "Project" })
    await user.api.tasks.create({ id: taskId, projectId, title: "Task", note: "Keep this", status: "todo", due: "2026-12-20" })
    await user.api.tasks.update({ id: taskId, projectId, changes: { status: "done" } })
    await user.api.tasks.update({ id: taskId, projectId, changes: { due: "2026-12-15" } })
    let task = (await user.api.tasks.list())[0]!
    expect(task).toMatchObject({ title: "Task", note: "Keep this", status: "done", due: "2026-12-15" })
    await user.api.tasks.update({ id: taskId, projectId, changes: { due: "" } })
    task = (await user.api.tasks.list())[0]!
    expect(task.due).toBeUndefined()
  } finally { await env.close() }
})
