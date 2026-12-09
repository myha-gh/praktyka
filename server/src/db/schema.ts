import { sql } from "drizzle-orm"
import { boolean, check, customType, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core"

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" })
const time = (name: string) => timestamp(name, { withTimezone: true, mode: "date" })
export const taskStatus = pgEnum("task_status", ["todo", "inProgress", "done"])

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  googleSubject: text("google_subject").notNull().unique(),
  email: text("email").notNull(),
  displayName: text("display_name").notNull(),
  groupFaculty: integer("group_faculty"),
  groupId: integer("group_id"),
  groupCourse: integer("group_course"),
  groupName: text("group_name"),
}, t => [check("complete_group", sql`num_nonnulls(${t.groupFaculty}, ${t.groupId}, ${t.groupCourse}, ${t.groupName}) IN (0, 4)`)])

export const sessions = pgTable("sessions", {
  tokenHash: bytea("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: time("expires_at").notNull(),
}, t => [index("sessions_by_user").on(t.userId)])

export const teachers = pgTable("teachers", {
  id: uuid("id").primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  notes: text("notes").notNull().default(""),
  email: text("email"),
}, t => [index("teachers_by_owner").on(t.ownerId)])

export const projects = pgTable("projects", {
  id: uuid("id").primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  color: text("color"),
  archived: boolean("archived").notNull().default(false),
}, t => [index("projects_by_owner").on(t.ownerId)])

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  note: text("note").notNull().default(""),
  status: taskStatus("status").notNull().default("todo"),
  dueAt: time("due_at"),
  createdAt: time("created_at").notNull().defaultNow(),
}, t => [index("tasks_by_project").on(t.projectId)])

export const userPreferences = pgTable("user_preferences", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  focusMinutes: integer("focus_minutes").notNull().default(25),
  breakMinutes: integer("break_minutes").notNull().default(5),
  hiddenSubjects: text("hidden_subjects").array().notNull().default([]),
}, t => [check("valid_pomodoro_minutes", sql`${t.focusMinutes} BETWEEN 1 AND 180 AND ${t.breakMinutes} BETWEEN 1 AND 180`)])

export const notes = pgTable("notes", {
  id: uuid("id").primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  createdAt: time("created_at").notNull().defaultNow(),
})

export const calendarEvents = pgTable("calendar_events", {
  id: text("id").notNull(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  start: timestamp("start", { mode: "string", withTimezone: false }).notNull(),
  end: timestamp("end", { mode: "string", withTimezone: false }),
  allDay: boolean("all_day").notNull().default(false),
  description: text("description"),
  meetingLink: text("meeting_link"),
  timeOverride: boolean("time_override").notNull().default(false),
  taskId: uuid("task_id").references(() => tasks.id, { onDelete: "cascade" }),
}, t => [
  primaryKey({ columns: [t.ownerId, t.id] }),
  check("event_positive_duration", sql`${t.end} IS NULL OR ${t.end} > ${t.start}`),
])
