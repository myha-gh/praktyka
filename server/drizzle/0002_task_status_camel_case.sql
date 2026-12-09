ALTER TYPE "public"."task_status" RENAME VALUE 'in_progress' TO 'inProgress';--> statement-breakpoint
UPDATE "change"
SET "value" = '"inProgress"'::jsonb
WHERE "task_id" IS NOT NULL AND "comment_id" IS NULL
  AND "kind" IN ('set_field', 'resolve') AND "field_name" = 'status'
  AND "value" = '"in_progress"'::jsonb;--> statement-breakpoint
UPDATE "change"
SET "value" = jsonb_set("value", '{status}', '"inProgress"'::jsonb)
WHERE "task_id" IS NOT NULL AND "comment_id" IS NULL AND "kind" = 'create'
  AND "value" ->> 'status' = 'in_progress';
