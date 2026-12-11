import { readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
import { expect, it } from "vitest"
import { id, setup } from "./setup.ts"

it("moves existing groups and Classroom copies into the simplified schema", async () => {
  const pg = new PGlite()
  try {
    for (const migration of ["0000_init", "0002_task_status_camel_case", "0003_stormy_songbird", "0004_sour_puff_adder", "0005_typed_workspace"]) {
      await pg.exec(await readFile(new URL(`../drizzle/${migration}.sql`, import.meta.url), "utf8"))
    }
    await pg.exec(`
      INSERT INTO student_groups (id, name, source_key, external_group_id, timezone)
        VALUES ('11111111-1111-4111-8111-111111111111', 'ІПЗ-21', 'pnu', '3:2:1203', 'Europe/Kyiv');
      INSERT INTO users (id, google_subject, email, display_name, group_chosen, student_group_id)
        VALUES ('22222222-2222-4222-8222-222222222222', 'subject', 'user@example.com', 'User', true, '11111111-1111-4111-8111-111111111111');
      INSERT INTO projects (id, owner_id, title, created_at, updated_at, archived_at)
        VALUES ('33333333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222222', 'Project', now(), now(), now());
      INSERT INTO tasks (id, project_id, title, note, status, created_at, updated_at)
        VALUES ('44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333', 'Assignment', 'Personal notes', 'inProgress', now(), now());
      INSERT INTO classroom_courses (user_id, google_course_id, name, last_seen_at)
        VALUES ('22222222-2222-4222-8222-222222222222', 'course', 'Course', now());
      INSERT INTO task_classroom_sources (task_id, owner_id, google_course_id, google_coursework_id, course_name, alternate_url, submission_state, last_checked_at, deleted_in_classroom_at)
        VALUES ('44444444-4444-4444-8444-444444444444', '22222222-2222-4222-8222-222222222222', 'course', 'work', 'Course', 'https://classroom.google.com/work', 'submitted', now(), now());
      INSERT INTO workspace_preferences (user_id, hidden_subjects) VALUES ('22222222-2222-4222-8222-222222222222', ARRAY['Math']);
      INSERT INTO classroom_seen_items (user_id, project_id, item_id)
        VALUES ('22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333', 'seen');
      INSERT INTO workspace_events (id, owner_id, title, start, class_name, task_id, project_id)
        VALUES ('block', '22222222-2222-4222-8222-222222222222', 'Block', '2026-12-07 09:00:00', 'task-event', '44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333');
      INSERT INTO sessions (token_hash, user_id, expires_at, revoked_at) VALUES
        (decode('01', 'hex'), '22222222-2222-4222-8222-222222222222', now() + interval '1 day', null),
        (decode('02', 'hex'), '22222222-2222-4222-8222-222222222222', now() + interval '1 day', now());
    `)
    await pg.exec(await readFile(new URL("../drizzle/0006_simplify_schema.sql", import.meta.url), "utf8"))
    expect((await pg.query("SELECT group_faculty, group_id, group_course, group_name, group_chosen FROM users")).rows).toEqual([
      { group_faculty: 3, group_id: 1203, group_course: 2, group_name: "ІПЗ-21", group_chosen: true },
    ])
    expect((await pg.query("SELECT title, note, status, classroom_course_id, classroom_work_id, classroom_submission, classroom_deleted FROM tasks")).rows).toEqual([
      { title: "Assignment", note: "Personal notes", status: "inProgress", classroom_course_id: "course", classroom_work_id: "work", classroom_submission: "submitted", classroom_deleted: true },
    ])
    expect((await pg.query("SELECT archived FROM projects")).rows).toEqual([{ archived: true }])
    expect((await pg.query("SELECT focus_minutes, break_minutes, hidden_subjects FROM workspace_preferences")).rows).toEqual([{ focus_minutes: 25, break_minutes: 5, hidden_subjects: ["Math"] }])
    expect((await pg.query("SELECT item_id FROM classroom_seen_items")).rows).toEqual([{ item_id: "seen" }])
    expect((await pg.query("SELECT * FROM sessions")).rows).toHaveLength(1)
    const tables = (await pg.query<{ tablename: string }>("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")).rows.map(row => row.tablename)
    for (const table of ["student_groups", "google_connections", "classroom_courses", "task_classroom_sources", "schedule_imports", "schedule_entries"]) expect(tables).not.toContain(table)
    await expect(pg.exec("UPDATE tasks SET classroom_work_id = null")).rejects.toThrow()
    await expect(pg.exec("UPDATE users SET group_name = null")).rejects.toThrow()
    await pg.exec("DELETE FROM projects")
    for (const table of ["tasks", "workspace_events", "classroom_seen_items"]) expect((await pg.query(`SELECT * FROM ${table}`)).rows).toEqual([])
  } finally { await pg.close() }
})

it("deletes a project and its dependent data without affecting personal notes or other accounts", async () => {
  const env = await setup()
  try {
    const owner = await env.student("cascade-owner@example.com"), other = await env.student("cascade-other@example.com")
    const projectId = id(), taskId = id(), linkedNote = id(), personalNote = id(), otherProject = id()
    await owner.api.projects.save({ id: projectId, title: "Project" })
    await other.api.projects.save({ id: otherProject, title: "Other project" })
    await owner.api.tasks.create({ id: taskId, projectId, title: "Task", status: "todo" })
    await owner.api.notes.save({ id: linkedNote, projectId, title: "Linked", body: "" })
    await owner.api.notes.save({ id: personalNote, title: "Personal", body: "Keep" })
    await owner.api.calendar.save({ id: "block", title: "Block", start: "2026-12-07T09:00:00", end: "2026-12-07T10:00:00", className: "task-event", task: { projectId, taskId } })
    await owner.api.calendar.save({ id: "personal", title: "Personal", start: "2026-12-07", allDay: true, className: "custom-event" })
    await owner.api.projects.delete({ id: projectId })
    expect(await owner.api.tasks.list()).toEqual([])
    expect((await owner.api.notes.list()).map(note => note.id)).toEqual([personalNote])
    expect((await owner.api.calendar.list()).map(event => event.id)).toEqual(["personal"])
    expect((await other.api.projects.list()).map(project => project.id)).toEqual([otherProject])
    await owner.api.projects.save({ id: projectId, title: "Recreated" })
    expect(await owner.api.tasks.list()).toEqual([])
    expect((await owner.api.notes.list()).map(note => note.id)).toEqual([personalNote])
  } finally { await env.close() }
})
