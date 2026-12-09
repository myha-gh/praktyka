UPDATE "tasks" SET
  "note" = CASE WHEN "classroom_url" IS NOT NULL AND "classroom_url" <> '' AND position("classroom_url" in "note") = 0
    THEN concat_ws(E'\n\n', nullif("note", ''), "classroom_url") ELSE "note" END,
  "due_at" = CASE WHEN "classroom_course_id" IS NOT NULL
    THEN "personal_due_at"::timestamp AT TIME ZONE 'UTC'
    ELSE coalesce("personal_due_at"::timestamp AT TIME ZONE 'UTC', "due_at") END;
--> statement-breakpoint
DROP TABLE "classroom_seen_items" CASCADE;
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "complete_classroom_source";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "personal_due_at";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_course_id";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_work_id";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_course_name";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_url";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_submission";
--> statement-breakpoint
ALTER TABLE "tasks" DROP COLUMN "classroom_deleted";
--> statement-breakpoint
DROP TYPE "public"."classroom_submission_state";
