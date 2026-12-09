import { readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { id, setup } from "./setup.ts"

it("converts existing imported tasks to ordinary tasks without losing notes, links, or personal deadlines", async () => {
  const pg = new PGlite()
  try {
    for (const migration of ["0000_init", "0002_task_status_camel_case", "0003_stormy_songbird", "0004_sour_puff_adder", "0005_typed_workspace", "0006_simplify_schema", "0007_rename_resource_tables"]) {
      await pg.exec(await readFile(new URL(`../drizzle/${migration}.sql`, import.meta.url), "utf8"))
    }
    await pg.exec(`
      INSERT INTO users (id, google_subject, email, display_name) VALUES ('11111111-1111-4111-8111-111111111111', 'sub', 'user@example.com', 'User');
      INSERT INTO projects (id, owner_id, title) VALUES ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'Project');
      INSERT INTO tasks (id, project_id, title, note, status, due_at, personal_due_at, classroom_course_id, classroom_work_id, classroom_course_name, classroom_url, classroom_submission) VALUES
        ('33333333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222222', 'Copied title', 'My notes', 'inProgress', '2026-12-10 09:00:00+00', '2026-12-09', 'course', 'work', 'Course', 'https://classroom.google.com/work', 'submitted'),
        ('44444444-4444-4444-8444-444444444444', '22222222-2222-4222-8222-222222222222', 'Other copy', 'https://classroom.google.com/work', 'done', '2026-12-10 09:00:00+00', null, 'course', 'work', 'Course', 'https://classroom.google.com/work', 'returned');
      INSERT INTO tasks (id, project_id, title, note, due_at) VALUES ('55555555-5555-4555-8555-555555555555', '22222222-2222-4222-8222-222222222222', 'Manual task', 'Manual notes', '2026-12-20 00:00:00+00');
      INSERT INTO classroom_seen_items (project_id, item_id) VALUES ('22222222-2222-4222-8222-222222222222', 'seen');
    `)
    await pg.exec(await readFile(new URL("../drizzle/0008_classroom_one_time_import.sql", import.meta.url), "utf8"))
    expect((await pg.query("SELECT title, note, status, to_char(due_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS due FROM tasks ORDER BY id")).rows).toEqual([
      { title: "Copied title", note: "My notes\n\nhttps://classroom.google.com/work", status: "inProgress", due: "2026-12-09" },
      { title: "Other copy", note: "https://classroom.google.com/work", status: "done", due: null },
      { title: "Manual task", note: "Manual notes", status: "todo", due: "2026-12-20" },
    ])
    expect((await pg.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename = 'classroom_seen_items'")).rows).toEqual([])
    expect((await pg.query("SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'tasks' AND (column_name LIKE 'classroom_%' OR column_name = 'personal_due_at')")).rows).toEqual([])
  } finally { await pg.close() }
})

describe("ordinary task copies", () => {
  let env: Awaited<ReturnType<typeof setup>>
  beforeAll(async () => { env = await setup() })
  afterAll(async () => { await env.close() })

  it("saves repeated copies without Google access and allows ordinary title, note, status, and deadline edits", async () => {
    const user = await env.student("one-time@example.com"), projectId = id()
    await user.api.projects.save({ id: projectId, title: "Project" })
    const verifyGoogle = vi.spyOn(env.fake.google, "verifyAccessToken")
    const first = id(), second = id(), title = "Complete assignment title ".repeat(12).trim(), link = "https://classroom.google.com/work"
    await user.api.tasks.createMany({ projectId, tasks: [first, second].map(id => ({ id, title, note: link, status: "todo" })) })
    expect(verifyGoogle).not.toHaveBeenCalled()
    expect(await user.api.tasks.list()).toEqual(expect.arrayContaining([first, second].map(id => expect.objectContaining({ id, title, note: link, status: "todo", due: undefined }))))
    await user.api.tasks.update({ id: first, projectId, changes: { title: "My title", note: `${link}\nMy own notes`, status: "done", due: "2026-12-12" } })
    const rows = await user.api.tasks.list()
    expect(rows.find(task => task.id === first)).toMatchObject({ title: "My title", status: "done", due: "2026-12-12" })
    expect(rows.find(task => task.id === second)).toMatchObject({ title, note: link, status: "todo", due: undefined })
    for (const task of rows) expect(task).not.toHaveProperty("classroom")
    expect(await user.api.preferences.get()).not.toHaveProperty("seen")
    verifyGoogle.mockRestore()
  })

  it("saves the entire selection atomically and enforces project ownership and archive rules", async () => {
    const owner = await env.student("atomic-owner@example.com"), other = await env.student("atomic-other@example.com")
    const projectId = id(), existing = id(), unsaved = id()
    await owner.api.projects.save({ id: projectId, title: "Project" })
    await owner.api.tasks.create({ id: existing, projectId, title: "Existing", status: "todo" })
    await expect(owner.api.tasks.createMany({ projectId, tasks: [
      { id: unsaved, title: "Must roll back", status: "todo" }, { id: existing, title: "Collision", status: "todo" },
    ] })).rejects.toBeDefined()
    expect((await owner.api.tasks.list()).map(task => task.id)).toEqual([existing])
    await expect(other.api.tasks.createMany({ projectId, tasks: [{ id: id(), title: "Foreign", status: "todo" }] })).rejects.toMatchObject({ code: "NOT_FOUND" })
    await owner.api.projects.save({ id: projectId, title: "Project", archived: true })
    await expect(owner.api.tasks.createMany({ projectId, tasks: [{ id: id(), title: "Archived", status: "todo" }] })).rejects.toMatchObject({ code: "BAD_REQUEST" })
    await expect((await env.anonymous()).tasks.createMany({ projectId, tasks: [{ id: id(), title: "Anonymous", status: "todo" }] })).rejects.toMatchObject({ code: "UNAUTHORIZED" })
  })
})
