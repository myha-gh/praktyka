import { afterAll, beforeAll, expect, test } from "vitest"
import { id, setup } from "./setup.ts"

let app: Awaited<ReturnType<typeof setup>>
beforeAll(async () => { app = await setup() })
afterAll(async () => { await app.close() })
const student = (name: string, onboarded = true) => app.student(`${name}@example.com`, { onboarded })
const event = (eventId = id()) => ({ id: eventId, title: "Підготовка", start: "2026-12-10T09:00:00", end: "2026-12-10T10:00:00", className: "custom-event" })
async function workspace(name: string) {
  const { api } = await student(name)
  const projectId = id(), taskId = id()
  await api.projects.save({ id: projectId, title: "Лабораторні", color: "blue" })
  await api.tasks.create({ id: taskId, projectId, title: "Звіт", status: "todo" })
  return { api, projectId, taskId }
}

test("TC-001 FR-01 (+) Google account signs in and sign-out revokes access", async () => {
  const { api } = await student("tc001")
  expect((await api.me.get()).email).toBe("tc001@example.com")
  await api.auth.signOut()
  await expect(api.projects.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
})
test("TC-002 FR-02 (+) group selection and later change survive a new session", async () => {
  const { api } = await student("tc002", false)
  expect((await api.me.get()).group).toBeNull()
  const group = { faculty: 3, id: 1204, course: 4, name: "ІПЗ-41" }
  await api.me.setGroup({ group: { ...group, id: 1203, name: "ІПЗ-21", course: 2 } })
  await api.me.setGroup({ group })
  expect((await (await student("tc002", false)).api.me.get()).group).toEqual(group)
})
test("TC-003 FR-03 (+) project title, color, archive and restore persist", async () => {
  const { api } = await student("tc003"), projectId = id()
  await api.projects.save({ id: projectId, title: "Практика", color: "blue" })
  expect(await api.projects.list()).toMatchObject([{ id: projectId, title: "Практика", color: "blue" }])
  await api.projects.save({ id: projectId, title: "Практика 2", color: "mint", archived: true })
  expect(await api.projects.list()).toMatchObject([{ title: "Практика 2", color: "mint", archived: true }])
  await api.projects.save({ id: projectId, title: "Практика 2", color: "mint", archived: false })
  expect(await (await student("tc003")).api.projects.list()).toMatchObject([{ archived: false }])
})
test("TC-004 FR-04 (+) task CRUD permits no deadline and preserves notes", async () => {
  const { api, projectId, taskId } = await workspace("tc004")
  expect(await api.tasks.list()).toMatchObject([{ id: taskId, projectId, due: undefined }])
  await api.tasks.update({ id: taskId, projectId, changes: { title: "Фінальний звіт", note: "Результати", due: "2026-12-20" } })
  expect(await (await student("tc004")).api.tasks.list()).toMatchObject([{ title: "Фінальний звіт", note: "Результати", due: "2026-12-20" }])
  await api.tasks.delete({ id: taskId, projectId })
  expect(await api.tasks.list()).toEqual([])
})
test("TC-005 FR-05 (+) all three task states survive a fresh session", async () => {
  const { api, projectId, taskId } = await workspace("tc005")
  for (const status of ["todo", "inProgress", "done"] as const) {
    await api.tasks.update({ id: taskId, projectId, changes: { status } })
    expect(await (await student("tc005")).api.tasks.list()).toMatchObject([{ id: taskId, status }])
  }
})
test("TC-007 FR-07 (+) retiming and removing a task block preserves its task", async () => {
  const { api, projectId, taskId } = await workspace("tc007"), block = { ...event(), task: { projectId, taskId } }
  await api.calendar.save(block)
  await api.calendar.save({ ...block, start: "2026-12-11T11:00:00", end: "2026-12-11T12:00:00" })
  expect(await api.calendar.list()).toMatchObject([{ id: block.id, start: "2026-12-11T11:00:00", end: "2026-12-11T12:00:00", task: block.task }])
  await api.calendar.delete({ id: block.id })
  expect(await api.calendar.list()).toEqual([])
  expect(await api.tasks.list()).toMatchObject([{ id: taskId, status: "todo" }])
})
test("TC-008a FR-08 (+) hidden subjects can be saved and restored", async () => {
  const { api } = await student("tc008")
  await api.preferences.patch({ hiddenSubjects: ["Математика"] })
  expect((await (await student("tc008")).api.preferences.get()).hiddenSubjects).toEqual(["Математика"])
  await api.preferences.patch({ hiddenSubjects: [] })
  expect((await api.preferences.get()).hiddenSubjects).toEqual([])
})
test("TC-010 FR-10 (+) personal and project notes support create, edit, reopen and delete", async () => {
  const { api, projectId } = await workspace("tc010")
  for (const relatedProject of [undefined, projectId]) {
    const noteId = id()
    await api.notes.save({ id: noteId, projectId: relatedProject, title: "Конспект", body: "Початок" })
    await api.notes.save({ id: noteId, projectId: relatedProject, title: "Конспект 2", body: "Оновлено" })
    expect(await (await student("tc010")).api.notes.get({ id: noteId })).toMatchObject({ projectId: relatedProject, body: "Оновлено", title: "Конспект 2" })
    await api.notes.delete({ id: noteId })
    await expect(api.notes.get({ id: noteId })).rejects.toMatchObject({ code: "NOT_FOUND" })
  }
})
test("TC-011 FR-11 (+) teacher accepts optional email, editing and deletion", async () => {
  const { api } = await student("tc011"), teacherId = id()
  await api.teachers.save({ id: teacherId, fullName: "Іван Петренко" })
  expect(await api.teachers.list()).toMatchObject([{ email: null }])
  await api.teachers.save({ id: teacherId, fullName: "Іван Петренко", email: "teacher@pnu.edu.ua", notes: "Консультація у вівторок" })
  expect(await (await student("tc011")).api.teachers.list()).toMatchObject([{ email: "teacher@pnu.edu.ua", notes: "Консультація у вівторок" }])
  await api.teachers.delete({ id: teacherId })
  expect(await api.teachers.list()).toEqual([])
})
test("TC-012 FR-12 (+) Pomodoro accepts and restores inclusive duration boundaries", async () => {
  const { api } = await student("tc012")
  await api.preferences.patch({ minutes: { focus: 1, break: 180 } })
  expect((await (await student("tc012")).api.preferences.get()).minutes).toEqual({ focus: 1, break: 180 })
})
test("TC-013 FR-13 (-) another account cannot read, change or remove personal resources", async () => {
  const { api, projectId, taskId } = await workspace("tc013-owner")
  const other = (await student("tc013-other")).api, noteId = id(), teacherId = id(), block = event()
  await api.notes.save({ id: noteId, title: "Приватно", body: "Секрет" })
  await api.teachers.save({ id: teacherId, fullName: "Викладач" })
  await api.calendar.save(block)
  for (const list of [other.projects.list, other.tasks.list, other.notes.list, other.teachers.list, other.calendar.list]) expect(await list()).toEqual([])
  await expect(other.notes.get({ id: noteId })).rejects.toMatchObject({ code: "NOT_FOUND" })
  await expect(other.projects.save({ id: projectId, title: "Злам" })).rejects.toBeDefined()
  await expect(other.projects.delete({ id: projectId })).rejects.toBeDefined()
  await expect(other.tasks.update({ id: taskId, projectId, changes: { title: "Злам" } })).rejects.toBeDefined()
  await expect(other.tasks.delete({ id: taskId, projectId })).rejects.toBeDefined()
  await expect(other.notes.save({ id: noteId, title: "Злам", body: "" })).rejects.toBeDefined()
  await other.notes.delete({ id: noteId })
  await expect(other.teachers.save({ id: teacherId, fullName: "Злам" })).rejects.toBeDefined()
  expect(await other.teachers.delete({ id: teacherId })).toEqual({ deleted: false })
  await other.calendar.save({ ...block, title: "Чужа копія" })
  await other.calendar.delete({ id: block.id })
  expect(await api.projects.list()).toMatchObject([{ title: "Лабораторні" }])
  expect(await api.tasks.list()).toMatchObject([{ title: "Звіт" }])
  expect(await api.notes.get({ id: noteId })).toMatchObject({ body: "Секрет" })
  expect(await api.teachers.list()).toMatchObject([{ fullName: "Викладач" }])
  expect(await api.calendar.list()).toMatchObject([{ title: block.title }])
})
test("TC-014 FR-01 (-) forged Google token leaves private data inaccessible", async () => {
  const api = await app.anonymous()
  await expect(api.auth.signIn({ accessToken: "forged" })).rejects.toMatchObject({ code: "UNAUTHORIZED" })
  await expect(api.projects.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
})
test("TC-015 FR-02 (-) missing group blocks workspace and null group is rejected", async () => {
  const { api } = await student("tc015", false)
  await expect(api.projects.list()).rejects.toMatchObject({ code: "PRECONDITION_FAILED" })
  await expect(api.me.setGroup({ group: null! })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect((await api.me.get()).group).toBeNull()
})
test("TC-016 FR-14 (-) blank project and task titles create no records", async () => {
  const { api, projectId } = await workspace("tc016")
  await expect(api.projects.save({ id: id(), title: "  " })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  await expect(api.tasks.create({ id: id(), projectId, title: "  ", status: "todo" })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect(await api.projects.list()).toHaveLength(1)
  expect(await api.tasks.list()).toHaveLength(1)
})
test("TC-017 FR-04 FR-05 FR-14 (-) invalid date or status does not overwrite task", async () => {
  const { api, projectId, taskId } = await workspace("tc017")
  await expect(api.tasks.update({ id: taskId, projectId, changes: { due: "2026-02-31" } })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  await expect(api.tasks.update({ id: taskId, projectId, changes: { status: "cancelled" as "todo" } })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect(await api.tasks.list()).toMatchObject([{ id: taskId, status: "todo", due: undefined }])
})
test("TC-018 FR-11 FR-14 (-) invalid email creates no teacher", async () => {
  const { api } = await student("tc018")
  await expect(api.teachers.save({ id: id(), fullName: "Викладач", email: "not-an-email" })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect(await api.teachers.list()).toEqual([])
})
test("TC-019 FR-07 FR-14 (-) reversed or equal event intervals are rejected", async () => {
  const { api } = await student("tc019"), value = event()
  for (const end of [value.start, "2026-12-10T08:00:00"]) await expect(api.calendar.save({ ...value, end })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect(await api.calendar.list()).toEqual([])
})
test("TC-020 FR-12 FR-14 (-) invalid durations leave saved Pomodoro settings intact", async () => {
  const { api } = await student("tc020")
  await api.preferences.patch({ minutes: { focus: 25, break: 5 } })
  for (const focus of [0, 181, 1.5]) await expect(api.preferences.patch({ minutes: { focus, break: 5 } })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  expect((await api.preferences.get()).minutes).toEqual({ focus: 25, break: 5 })
})
test("TC-021 FR-07 FR-14 (-) an event without an end is rejected and not persisted", async () => {
  const { api } = await student("tc021"), { end: _end, ...incomplete } = event()
  const result = await api.calendar.save(incomplete).then(() => "ACCEPTED", error => error.code)
  const saved = await api.calendar.list()
  expect({ result, saved: saved.length }).toEqual({ result: "BAD_REQUEST", saved: 0 })
})
test("TC-022 FR-07 FR-14 (-) an all-day event without an end is accepted and persisted", async () => {
  const { api } = await student("all-day-without-end")
  const value = { id: id(), title: "Увесь день", start: "2026-12-10", allDay: true, className: "custom-event" }
  await api.calendar.save(value)
  expect(await api.calendar.list()).toMatchObject([{ ...value, end: undefined }])
})
