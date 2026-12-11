import { readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { id, setup } from "./setup.ts"

it("resets populated development storage and replaces JSON with constrained columns", async () => {
  const pg = new PGlite()
  try {
    for (const migration of ["0000_init", "0002_task_status_camel_case", "0003_stormy_songbird", "0004_sour_puff_adder"]) {
      await pg.exec(await readFile(new URL(`../drizzle/${migration}.sql`, import.meta.url), "utf8"))
    }
    await pg.exec(`
      INSERT INTO users (id, google_subject, email, display_name) VALUES ('11111111-1111-4111-8111-111111111111', 'sub', 'user@example.com', 'User');
      INSERT INTO workspace_preferences (user_id, value) VALUES ('11111111-1111-4111-8111-111111111111', '{"groupChosen":true}');
      INSERT INTO workspace_notes (id, owner_id, value) VALUES ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', '{"title":"legacy"}');
      INSERT INTO workspace_events (id, owner_id, value) VALUES ('legacy', '11111111-1111-4111-8111-111111111111', '{}');
    `)
    await pg.exec(await readFile(new URL("../drizzle/0005_typed_workspace.sql", import.meta.url), "utf8"))
    expect((await pg.query("SELECT * FROM users")).rows).toEqual([])
    expect((await pg.query("SELECT * FROM workspace_notes")).rows).toEqual([])
    expect((await pg.query("SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND data_type IN ('json', 'jsonb')")).rows).toEqual([])
    const tables = (await pg.query<{ tablename: string }>("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")).rows.map(row => row.tablename)
    for (const name of ["change", "change_parents", "task_comments", "classroom_change_reads", "task_details"]) expect(tables).not.toContain(name)
  } finally { await pg.close() }
})

describe("typed workspace resources", () => {
  let env: Awaited<ReturnType<typeof setup>>
  beforeAll(async () => { env = await setup() })
  afterAll(async () => { await env.close() })

  it("round-trips local times and all-day dates without timezone shifts", async () => {
    const { api } = await env.student("calendar-types@example.com")
    await api.calendar.save({ id: "local", title: "Local", start: "2026-03-29T09:15:00", end: "2026-03-29T10:15:00", className: "", meetingLink: "https://meet.google.com/example", timeOverride: true })
    await api.calendar.save({ id: "day", title: "Day", start: "2026-12-07", end: "2026-12-09", allDay: true, className: "" })
    const events = await api.calendar.list()
    expect(events.find(event => event.id === "local")).toMatchObject({ start: "2026-03-29T09:15:00", end: "2026-03-29T10:15:00", timeOverride: true, meetingLink: "https://meet.google.com/example" })
    expect(events.find(event => event.id === "day")).toMatchObject({ start: "2026-12-07", end: "2026-12-09", allDay: true })
    await expect(api.calendar.save({ id: "bad", title: "Bad", start: "2026-12-07T10:00:00", end: "2026-12-07T09:00:00", className: "" })).rejects.toMatchObject({ code: "BAD_REQUEST" })
  })

  it("requires a saved group and rejects clearing it", async () => {
    const { api } = await env.student("group-types@example.com", { onboarded: false })
    expect(await api.me.get()).toMatchObject({ group: null })
    expect(await api.me.get()).not.toHaveProperty("groupChosen")
    await expect(api.projects.list()).rejects.toMatchObject({ code: "PRECONDITION_FAILED" })
    await api.me.setGroup({ group: { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" } })
    expect(await api.me.get()).toMatchObject({ group: { name: "ІПЗ-21" } })
    await expect(api.me.setGroup({ group: null! })).rejects.toMatchObject({ code: "BAD_REQUEST" })
    await expect(api.projects.list()).resolves.toEqual([])
  })

  it("rejects foreign task references and removes planned blocks when a task is deleted", async () => {
    const owner = await env.student("event-owner@example.com"), other = await env.student("event-other@example.com")
    const projectId = id(), taskId = id()
    await owner.api.projects.save({ id: projectId, title: "Project" })
    await owner.api.tasks.create({ id: taskId, projectId, title: "Task", status: "todo" })
    const event = { id: "block", title: "Block", start: "2026-12-07T09:00:00", end: "2026-12-07T10:00:00", className: "", task: { projectId, taskId } }
    await expect(other.api.calendar.save(event)).rejects.toMatchObject({ code: "NOT_FOUND" })
    await owner.api.calendar.save(event)
    await owner.api.tasks.delete({ id: taskId, projectId })
    expect(await owner.api.calendar.list()).toEqual([])
    await expect(owner.api.calendar.save(event)).rejects.toMatchObject({ code: "NOT_FOUND" })
  })
})
