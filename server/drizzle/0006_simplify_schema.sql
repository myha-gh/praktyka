ALTER TABLE "classroom_seen_items" DROP CONSTRAINT "classroom_seen_items_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "projects" DROP CONSTRAINT "projects_owner_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "teachers" DROP CONSTRAINT "teachers_owner_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "users_student_group_id_student_groups_id_fk";
--> statement-breakpoint
ALTER TABLE "workspace_events" DROP CONSTRAINT "workspace_events_project_id_task_id_tasks_project_id_id_fk";
--> statement-breakpoint
ALTER TABLE "projects" DROP CONSTRAINT "projects_owner_id_id_unique";
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_project_id_id_unique";
--> statement-breakpoint
ALTER TABLE "teachers" DROP CONSTRAINT "teachers_owner_id_id_unique";
--> statement-breakpoint
ALTER TABLE "workspace_events" DROP CONSTRAINT "event_task_reference_complete";
--> statement-breakpoint
ALTER TABLE "workspace_preferences" DROP CONSTRAINT "valid_pomodoro_minutes";
--> statement-breakpoint
ALTER TABLE "classroom_seen_items" DROP CONSTRAINT "classroom_seen_items_user_id_project_id_item_id_pk";
--> statement-breakpoint
UPDATE "workspace_preferences" SET "focus_minutes" = coalesce("focus_minutes", 25), "break_minutes" = coalesce("break_minutes", 5);
--> statement-breakpoint
DROP INDEX "tasks_by_project_status";
--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "created_at" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "workspace_preferences" ALTER COLUMN "focus_minutes" SET DEFAULT 25;
--> statement-breakpoint
ALTER TABLE "workspace_preferences" ALTER COLUMN "focus_minutes" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "workspace_preferences" ALTER COLUMN "break_minutes" SET DEFAULT 5;
--> statement-breakpoint
ALTER TABLE "workspace_preferences" ALTER COLUMN "break_minutes" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "classroom_seen_items" ADD CONSTRAINT "classroom_seen_items_project_id_item_id_pk" PRIMARY KEY("project_id","item_id");
--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "archived" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_course_id" text;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_work_id" text;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_course_name" text;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_url" text;
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_submission" "classroom_submission_state";
--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "classroom_deleted" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "group_faculty" integer;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "group_id" integer;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "group_course" integer;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "group_name" text;
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "teachers" ADD CONSTRAINT "teachers_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "workspace_events" ADD CONSTRAINT "workspace_events_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "projects_by_owner" ON "projects" USING btree ("owner_id");
--> statement-breakpoint
CREATE INDEX "tasks_by_project" ON "tasks" USING btree ("project_id");
--> statement-breakpoint
CREATE INDEX "teachers_by_owner" ON "teachers" USING btree ("owner_id");
--> statement-breakpoint
UPDATE "users" AS u SET
  "group_faculty" = split_part(g."external_group_id", ':', 1)::integer,
  "group_course" = split_part(g."external_group_id", ':', 2)::integer,
  "group_id" = split_part(g."external_group_id", ':', 3)::integer,
  "group_name" = g."name"
FROM "student_groups" AS g WHERE u."student_group_id" = g."id";
--> statement-breakpoint
UPDATE "tasks" AS t SET
  "classroom_course_id" = s."google_course_id",
  "classroom_work_id" = s."google_coursework_id",
  "classroom_course_name" = s."course_name",
  "classroom_url" = s."alternate_url",
  "classroom_submission" = s."submission_state",
  "classroom_deleted" = s."deleted_in_classroom_at" IS NOT NULL
FROM "task_classroom_sources" AS s WHERE t."id" = s."task_id";
--> statement-breakpoint
UPDATE "projects" SET "archived" = "archived_at" IS NOT NULL;
--> statement-breakpoint
DELETE FROM "sessions" WHERE "revoked_at" IS NOT NULL OR "expires_at" <= now();
--> statement-breakpoint
DELETE FROM "teachers" WHERE "archived_at" IS NOT NULL;
--> statement-breakpoint
DELETE FROM "projects" WHERE "deleted_at" IS NOT NULL;
--> statement-breakpoint
DELETE FROM "tasks" WHERE "archived_at" IS NOT NULL;
--> statement-breakpoint
ALTER TABLE "classroom_seen_items" DROP COLUMN "user_id";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "description";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "due_at";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "created_at";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "updated_at";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "archived_at";
--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "deleted_at";
--> statement-breakpoint
ALTER TABLE "sessions" DROP COLUMN "created_at";
--> statement-breakpoint
ALTER TABLE "sessions" DROP COLUMN "revoked_at";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "updated_at";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "archived_at";
--> statement-breakpoint
ALTER TABLE "teachers" DROP COLUMN "university_url";
--> statement-breakpoint
ALTER TABLE "teachers" DROP COLUMN "created_at";
--> statement-breakpoint
ALTER TABLE "teachers" DROP COLUMN "updated_at";
--> statement-breakpoint
ALTER TABLE "teachers" DROP COLUMN "archived_at";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "avatar_url";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "student_group_id";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "timezone";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "created_at";
--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "updated_at";
--> statement-breakpoint
ALTER TABLE "workspace_events" DROP COLUMN "class_name";
--> statement-breakpoint
ALTER TABLE "workspace_events" DROP COLUMN "project_id";
--> statement-breakpoint
ALTER TABLE "workspace_notes" DROP COLUMN "updated_at";
--> statement-breakpoint
DROP TABLE "classroom_courses" CASCADE;
--> statement-breakpoint
DROP TABLE "google_connections" CASCADE;
--> statement-breakpoint
DROP TABLE "schedule_entries" CASCADE;
--> statement-breakpoint
DROP TABLE "schedule_imports" CASCADE;
--> statement-breakpoint
DROP TABLE "student_groups" CASCADE;
--> statement-breakpoint
DROP TABLE "task_classroom_sources" CASCADE;
--> statement-breakpoint
DROP TYPE "public"."schedule_import_status";
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "complete_classroom_source" CHECK (num_nonnulls("tasks"."classroom_course_id", "tasks"."classroom_work_id", "tasks"."classroom_course_name", "tasks"."classroom_url", "tasks"."classroom_submission") IN (0, 5) AND ("tasks"."classroom_course_id" IS NOT NULL OR NOT "tasks"."classroom_deleted"));
--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "complete_group" CHECK (num_nonnulls("users"."group_faculty", "users"."group_id", "users"."group_course", "users"."group_name") IN (0, 4));
--> statement-breakpoint
ALTER TABLE "workspace_preferences" ADD CONSTRAINT "valid_pomodoro_minutes" CHECK ("workspace_preferences"."focus_minutes" BETWEEN 1 AND 180 AND "workspace_preferences"."break_minutes" BETWEEN 1 AND 180);
