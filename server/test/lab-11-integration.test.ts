import { afterAll, beforeAll, expect, test } from "vitest"
import { eq } from "drizzle-orm"
import { calendarEvents, notes, projects, tasks } from "../src/db/schema.ts"
import { id, setup } from "./setup.ts"
let app: Awaited<ReturnType<typeof setup>>
beforeAll(async () => { app = await setup() })
afterAll(async () => { await app.close() })
test("IT-001 FR-03 FR-04 server writes typed database records and reads them in a new session", async () => {
  const { api, userId } = await app.student("it001@example.com"), projectId = id(), taskId = id()
  await api.projects.save({ id: projectId, title: "Інтеграція", color: "mint" })
  await api.tasks.create({ id: taskId, projectId, title: "Перевірка БД", status: "inProgress", note: "Збережено", due: "2026-12-20" })
  expect(await app.db.select().from(projects).where(eq(projects.id, projectId))).toMatchObject([{ ownerId: userId, title: "Інтеграція" }])
  expect(await app.db.select().from(tasks).where(eq(tasks.id, taskId))).toMatchObject([{ projectId, title: "Перевірка БД", status: "inProgress", note: "Збережено" }])
  expect(await (await app.student("it001@example.com")).api.tasks.list()).toMatchObject([{ id: taskId, due: "2026-12-20" }])
})
test("IT-002 FR-09 FR-14 a duplicate task rolls back the whole import transaction", async () => {
  const { api } = await app.student("it002@example.com"), projectId = id(), taskId = id(), firstId = id()
  await api.projects.save({ id: projectId, title: "Імпорт" })
  await api.tasks.create({ id: taskId, projectId, title: "Існує", status: "todo" })
  await expect(api.tasks.createMany({ projectId, tasks: [{ id: firstId, title: "Новий", status: "todo" }, { id: taskId, title: "Дублікат", status: "todo" }] })).rejects.toBeDefined()
  expect(await app.db.select().from(tasks).where(eq(tasks.id, firstId))).toEqual([])
  expect(await api.tasks.list()).toMatchObject([{ id: taskId, title: "Існує" }])
})
test("IT-003 FR-03 FR-04 FR-07 FR-10 project deletion cascades without deleting personal notes", async () => {
  const { api } = await app.student("it003@example.com"), projectId = id(), taskId = id(), noteId = id(), personalId = id(), blockId = id()
  await api.projects.save({ id: projectId, title: "Видалення" })
  await api.tasks.create({ id: taskId, projectId, title: "Завдання", status: "todo" })
  await api.notes.save({ id: noteId, projectId, title: "Проектна", body: "Текст" })
  await api.notes.save({ id: personalId, title: "Особиста", body: "Залишається" })
  await api.calendar.save({ id: blockId, title: "Блок", className: "task-event", start: "2026-12-10T09:00:00", end: "2026-12-10T10:00:00", task: { projectId, taskId } })
  await api.projects.delete({ id: projectId })
  expect(await app.db.select().from(projects).where(eq(projects.id, projectId))).toEqual([])
  expect(await app.db.select().from(tasks).where(eq(tasks.id, taskId))).toEqual([])
  expect(await app.db.select().from(notes).where(eq(notes.id, noteId))).toEqual([])
  expect(await app.db.select().from(calendarEvents).where(eq(calendarEvents.id, blockId))).toEqual([])
  expect(await api.notes.get({ id: personalId })).toMatchObject({ body: "Залишається" })
})
