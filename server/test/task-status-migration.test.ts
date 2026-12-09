import { readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
import { expect, test } from "vitest"

test("status migration renames existing tasks and status history without changing descriptions", async () => {
  const pg = new PGlite()
  try {
    await pg.exec(`
      CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done');
      CREATE TABLE tasks (id integer, status task_status);
      CREATE TABLE change (task_id integer, comment_id integer, kind text, field_name text, value jsonb);
      INSERT INTO tasks VALUES (1, 'in_progress'), (2, 'todo'), (3, 'done');
      INSERT INTO change VALUES
        (1, NULL, 'create', NULL, '{"title":"Task","status":"in_progress"}'),
        (1, NULL, 'set_field', 'status', '"in_progress"'),
        (1, NULL, 'resolve', 'status', '"in_progress"'),
        (1, NULL, 'set_field', 'description', '"in_progress"');
    `)
    const migration = await readFile(new URL("../drizzle/0002_task_status_camel_case.sql", import.meta.url), "utf8")
    await pg.exec(migration)
    expect((await pg.query("SELECT status FROM tasks ORDER BY id")).rows).toEqual([
      { status: "inProgress" }, { status: "todo" }, { status: "done" },
    ])
    expect((await pg.query("SELECT value FROM change WHERE kind = 'create'")).rows).toEqual([
      { value: { title: "Task", status: "inProgress" } },
    ])
    expect((await pg.query("SELECT value FROM change WHERE field_name = 'status'")).rows).toEqual([
      { value: "inProgress" }, { value: "inProgress" },
    ])
    expect((await pg.query("SELECT value FROM change WHERE field_name = 'description'")).rows).toEqual([
      { value: "in_progress" },
    ])
  } finally {
    await pg.close()
  }
})
