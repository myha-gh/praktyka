import { expect, test } from "vitest"
import { eventFields, preferencesFields, projectFields, taskFields } from "../src/lib/resource-fields.ts"
const projectId = "11111111-1111-4111-8111-111111111111"
const task = { id: "22222222-2222-4222-8222-222222222222", projectId, title: "Звіт", status: "todo" }
const event = { id: "event", title: "Робота", className: "custom-event", start: "2026-12-10T09:00:00", end: "2026-12-10T10:00:00" }
test("UT-001 FR-03 FR-14 trims a valid project title", () => { expect(projectFields.parse({ id: projectId, title: "  Практика  " }).title).toBe("Практика") })
test("UT-002 FR-14 rejects a blank project title", () => { expect(projectFields.safeParse({ id: projectId, title: " \n " }).success).toBe(false) })
test("UT-003 FR-04 allows a task without a deadline", () => { expect(taskFields.safeParse(task).success).toBe(true) })
test("UT-004 FR-05 accepts exactly the three specified states", () => { for (const status of ["todo", "inProgress", "done"]) expect(taskFields.safeParse({ ...task, status }).success).toBe(true); expect(taskFields.safeParse({ ...task, status: "cancelled" }).success).toBe(false) })
test("UT-005 FR-14 accepts leap day and rejects nonexistent calendar dates", () => { expect(taskFields.safeParse({ ...task, due: "2028-02-29" }).success).toBe(true); for (const due of ["2026-02-29", "2026-02-31", "2026-13-01"]) expect(taskFields.safeParse({ ...task, due }).success).toBe(false) })
test("UT-006 FR-07 accepts a positive event interval", () => { expect(eventFields.safeParse(event).success).toBe(true) })
test("UT-007 FR-14 rejects equal and reversed event intervals", () => { for (const end of [event.start, "2026-12-10T08:00:00"]) expect(eventFields.safeParse({ ...event, end }).success).toBe(false) })
test("UT-008 FR-12 accepts Pomodoro duration boundaries 1 and 180", () => { expect(preferencesFields.safeParse({ minutes: { focus: 1, break: 180 } }).success).toBe(true) })
test("UT-009 FR-12 FR-14 rejects invalid values in either duration field", () => { for (const value of [0, 181, 1.5, "25", null]) for (const field of ["focus", "break"]) expect(preferencesFields.safeParse({ minutes: { focus: 25, break: 5, [field]: value } }).success).toBe(false) })
test("UT-010 FR-04 FR-14 enforces the task note length boundary", () => { expect(taskFields.safeParse({ ...task, note: "а".repeat(20002) }).success).toBe(true); expect(taskFields.safeParse({ ...task, note: "а".repeat(20003) }).success).toBe(false) })
