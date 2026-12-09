TRUNCATE TABLE "users", "student_groups" CASCADE;
--> statement-breakpoint
CREATE TABLE "classroom_seen_items" (
	"user_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"item_id" text NOT NULL,
	CONSTRAINT "classroom_seen_items_user_id_project_id_item_id_pk" PRIMARY KEY("user_id","project_id","item_id")
);
--> statement-breakpoint
ALTER TABLE "change" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "change_parents" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "classroom_change_reads" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "task_comments" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "task_details" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "change" CASCADE;--> statement-breakpoint
DROP TABLE "change_parents" CASCADE;--> statement-breakpoint
DROP TABLE "classroom_change_reads" CASCADE;--> statement-breakpoint
DROP TABLE "task_comments" CASCADE;--> statement-breakpoint
DROP TABLE "task_details" CASCADE;--> statement-breakpoint
ALTER TABLE "task_classroom_sources" DROP CONSTRAINT "task_classroom_sources_assignment";--> statement-breakpoint
ALTER TABLE "task_classroom_sources" DROP CONSTRAINT "task_classroom_sources_task_id_tasks_id_fk";
--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "personal_due_at" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "note" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "group_chosen" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "title" text NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "start" timestamp NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "end" timestamp;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "all_day" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "meeting_link" text;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "class_name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "time_override" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "project_id" uuid;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD COLUMN "task_id" uuid;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD COLUMN "project_id" uuid;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD COLUMN "title" text NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD COLUMN "body" text NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace_preferences" ADD COLUMN "focus_minutes" integer;--> statement-breakpoint
ALTER TABLE "workspace_preferences" ADD COLUMN "break_minutes" integer;--> statement-breakpoint
ALTER TABLE "workspace_preferences" ADD COLUMN "hidden_subjects" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "classroom_seen_items" ADD CONSTRAINT "classroom_seen_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classroom_seen_items" ADD CONSTRAINT "classroom_seen_items_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_classroom_sources" ADD CONSTRAINT "task_classroom_sources_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_events" ADD CONSTRAINT "workspace_events_project_id_task_id_tasks_project_id_id_fk" FOREIGN KEY ("project_id","task_id") REFERENCES "public"."tasks"("project_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_notes" ADD CONSTRAINT "workspace_notes_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "task_classroom_sources_assignment" ON "task_classroom_sources" USING btree ("owner_id","google_course_id","google_coursework_id");--> statement-breakpoint
ALTER TABLE "task_classroom_sources" DROP COLUMN "source_due_at";--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "description";--> statement-breakpoint
ALTER TABLE "workspace_events" DROP COLUMN "value";--> statement-breakpoint
ALTER TABLE "workspace_notes" DROP COLUMN "value";--> statement-breakpoint
ALTER TABLE "workspace_preferences" DROP COLUMN "value";--> statement-breakpoint
ALTER TABLE "workspace_events" ADD CONSTRAINT "event_task_reference_complete" CHECK (("workspace_events"."project_id" IS NULL) = ("workspace_events"."task_id" IS NULL));--> statement-breakpoint
ALTER TABLE "workspace_events" ADD CONSTRAINT "event_positive_duration" CHECK ("workspace_events"."end" IS NULL OR "workspace_events"."end" > "workspace_events"."start");--> statement-breakpoint
ALTER TABLE "workspace_preferences" ADD CONSTRAINT "valid_pomodoro_minutes" CHECK (("workspace_preferences"."focus_minutes" IS NULL AND "workspace_preferences"."break_minutes" IS NULL) OR ("workspace_preferences"."focus_minutes" BETWEEN 1 AND 180 AND "workspace_preferences"."break_minutes" BETWEEN 1 AND 180 AND "workspace_preferences"."focus_minutes" IS NOT NULL AND "workspace_preferences"."break_minutes" IS NOT NULL));--> statement-breakpoint
DROP TYPE "public"."change_channel";--> statement-breakpoint
DROP TYPE "public"."change_kind";
