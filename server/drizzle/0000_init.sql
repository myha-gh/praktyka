CREATE TYPE "public"."change_channel" AS ENUM('web', 'classroom');--> statement-breakpoint
CREATE TYPE "public"."change_kind" AS ENUM('create', 'set_field', 'archive', 'resolve');--> statement-breakpoint
CREATE TYPE "public"."schedule_import_status" AS ENUM('running', 'succeeded', 'failed');--> statement-breakpoint
CREATE TYPE "public"."classroom_submission_state" AS ENUM('not_submitted', 'submitted', 'returned');--> statement-breakpoint
CREATE TYPE "public"."task_status" AS ENUM('todo', 'in_progress', 'done');--> statement-breakpoint
CREATE TABLE "change" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"task_id" uuid,
	"comment_id" uuid,
	"actor_id" uuid NOT NULL,
	"channel" "change_channel" NOT NULL,
	"kind" "change_kind" NOT NULL,
	"field_name" text,
	"value" jsonb NOT NULL,
	"schema_version" integer DEFAULT 1 NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sync_seq" bigint GENERATED ALWAYS AS IDENTITY (sequence name "change_sync_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	CONSTRAINT "change_sync_seq_unique" UNIQUE("sync_seq"),
	CONSTRAINT "change_project_id_id_unique" UNIQUE("project_id","id"),
	CONSTRAINT "change_schema_version_positive" CHECK ("change"."schema_version" > 0),
	CONSTRAINT "change_comment_has_task" CHECK ("change"."comment_id" IS NULL OR "change"."task_id" IS NOT NULL),
	CONSTRAINT "change_field_name_matches_kind" CHECK (("change"."kind" IN ('set_field', 'resolve')) = ("change"."field_name" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "change_parents" (
	"project_id" uuid NOT NULL,
	"change_id" uuid NOT NULL,
	"parent_id" uuid NOT NULL,
	CONSTRAINT "change_parents_change_id_parent_id_pk" PRIMARY KEY("change_id","parent_id"),
	CONSTRAINT "change_parent_not_self" CHECK ("change_parents"."change_id" <> "change_parents"."parent_id")
);
--> statement-breakpoint
CREATE TABLE "classroom_change_reads" (
	"user_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"change_id" uuid NOT NULL,
	"read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "classroom_change_reads_user_id_change_id_pk" PRIMARY KEY("user_id","change_id")
);
--> statement-breakpoint
CREATE TABLE "classroom_courses" (
	"user_id" uuid NOT NULL,
	"google_course_id" text NOT NULL,
	"name" text NOT NULL,
	"alternate_url" text,
	"last_seen_at" timestamp with time zone NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "classroom_courses_user_id_google_course_id_pk" PRIMARY KEY("user_id","google_course_id")
);
--> statement-breakpoint
CREATE TABLE "google_connections" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"refresh_token_encrypted" "bytea" NOT NULL,
	"encryption_key_id" text NOT NULL,
	"granted_scopes" text[] NOT NULL,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_successful_refresh_at" timestamp with time zone,
	"last_classroom_sync_at" timestamp with time zone,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"color" text,
	"due_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "projects_owner_id_id_unique" UNIQUE("owner_id","id")
);
--> statement-breakpoint
CREATE TABLE "schedule_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"group_id" uuid NOT NULL,
	"import_id" uuid NOT NULL,
	"external_entry_id" text,
	"title" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"location" text,
	"teacher_name" text,
	CONSTRAINT "schedule_entries_import_id_external_entry_id_unique" UNIQUE("import_id","external_entry_id"),
	CONSTRAINT "schedule_entry_ends_after_start" CHECK ("schedule_entries"."ends_at" > "schedule_entries"."starts_at")
);
--> statement-breakpoint
CREATE TABLE "schedule_imports" (
	"id" uuid PRIMARY KEY NOT NULL,
	"group_id" uuid NOT NULL,
	"source_url" text NOT NULL,
	"status" "schedule_import_status" DEFAULT 'running' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"error_message" text,
	CONSTRAINT "schedule_imports_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "schedule_import_finished_when_done" CHECK (("schedule_imports"."status" = 'running') = ("schedule_imports"."finished_at" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" "bytea" PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "student_groups" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"source_key" text NOT NULL,
	"external_group_id" text NOT NULL,
	"timezone" text NOT NULL,
	CONSTRAINT "student_groups_source_key_external_group_id_unique" UNIQUE("source_key","external_group_id")
);
--> statement-breakpoint
CREATE TABLE "task_classroom_sources" (
	"task_id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"google_course_id" text NOT NULL,
	"google_coursework_id" text NOT NULL,
	"course_name" text NOT NULL,
	"alternate_url" text NOT NULL,
	"source_due_at" timestamp with time zone,
	"submission_state" "classroom_submission_state" DEFAULT 'not_submitted' NOT NULL,
	"source_updated_at" timestamp with time zone,
	"last_checked_at" timestamp with time zone NOT NULL,
	"deleted_in_classroom_at" timestamp with time zone,
	CONSTRAINT "task_classroom_sources_assignment" UNIQUE("owner_id","google_course_id","google_coursework_id")
);
--> statement-breakpoint
CREATE TABLE "task_comments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "task_comments_project_id_task_id_id_unique" UNIQUE("project_id","task_id","id"),
	CONSTRAINT "comment_body_not_blank" CHECK (length(btrim("task_comments"."body")) > 0)
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"project_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" "task_status" DEFAULT 'todo' NOT NULL,
	"due_at" timestamp with time zone,
	"personal_due_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "tasks_project_id_id_unique" UNIQUE("project_id","id")
);
--> statement-breakpoint
CREATE TABLE "teachers" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"full_name" text NOT NULL,
	"department" text,
	"work_email" text,
	"university_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "teachers_owner_id_id_unique" UNIQUE("owner_id","id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"google_subject" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"avatar_url" text,
	"student_group_id" uuid,
	"timezone" text DEFAULT 'Europe/Kyiv' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_google_subject_unique" UNIQUE("google_subject")
);
--> statement-breakpoint
ALTER TABLE "change" ADD CONSTRAINT "change_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change" ADD CONSTRAINT "change_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change" ADD CONSTRAINT "change_project_id_task_id_tasks_project_id_id_fk" FOREIGN KEY ("project_id","task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change" ADD CONSTRAINT "change_project_id_task_id_comment_id_task_comments_project_id_task_id_id_fk" FOREIGN KEY ("project_id","task_id","comment_id") REFERENCES "public"."task_comments"("project_id","task_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_parents" ADD CONSTRAINT "change_parents_project_id_change_id_change_project_id_id_fk" FOREIGN KEY ("project_id","change_id") REFERENCES "public"."change"("project_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "change_parents" ADD CONSTRAINT "change_parents_project_id_parent_id_change_project_id_id_fk" FOREIGN KEY ("project_id","parent_id") REFERENCES "public"."change"("project_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classroom_change_reads" ADD CONSTRAINT "classroom_change_reads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classroom_change_reads" ADD CONSTRAINT "classroom_change_reads_project_id_change_id_change_project_id_id_fk" FOREIGN KEY ("project_id","change_id") REFERENCES "public"."change"("project_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classroom_courses" ADD CONSTRAINT "classroom_courses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "google_connections" ADD CONSTRAINT "google_connections_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_entries" ADD CONSTRAINT "schedule_entries_group_id_import_id_schedule_imports_group_id_id_fk" FOREIGN KEY ("group_id","import_id") REFERENCES "public"."schedule_imports"("group_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedule_imports" ADD CONSTRAINT "schedule_imports_group_id_student_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."student_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_classroom_sources" ADD CONSTRAINT "task_classroom_sources_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_classroom_sources" ADD CONSTRAINT "task_classroom_sources_owner_id_google_course_id_classroom_courses_user_id_google_course_id_fk" FOREIGN KEY ("owner_id","google_course_id") REFERENCES "public"."classroom_courses"("user_id","google_course_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_project_id_task_id_tasks_project_id_id_fk" FOREIGN KEY ("project_id","task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teachers" ADD CONSTRAINT "teachers_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_student_group_id_student_groups_id_fk" FOREIGN KEY ("student_group_id") REFERENCES "public"."student_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "change_by_project_cursor" ON "change" USING btree ("project_id","sync_seq");--> statement-breakpoint
CREATE INDEX "change_by_task_time" ON "change" USING btree ("task_id","occurred_at","id");--> statement-breakpoint
CREATE INDEX "change_parents_by_parent" ON "change_parents" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "schedule_entries_by_time" ON "schedule_entries" USING btree ("import_id","starts_at");--> statement-breakpoint
CREATE INDEX "successful_schedule_imports" ON "schedule_imports" USING btree ("group_id","finished_at" DESC NULLS LAST) WHERE "schedule_imports"."status" = 'succeeded';--> statement-breakpoint
CREATE INDEX "sessions_by_user" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "comments_by_task_time" ON "task_comments" USING btree ("task_id","created_at");--> statement-breakpoint
CREATE INDEX "tasks_by_project_status" ON "tasks" USING btree ("project_id","status") WHERE "tasks"."archived_at" IS NULL;