ALTER TABLE "workspace_events" RENAME TO "calendar_events";
--> statement-breakpoint
ALTER TABLE "workspace_notes" RENAME TO "notes";
--> statement-breakpoint
ALTER TABLE "workspace_preferences" RENAME TO "user_preferences";
--> statement-breakpoint
ALTER TABLE "calendar_events" RENAME CONSTRAINT "workspace_events_owner_id_id_pk" TO "calendar_events_owner_id_id_pk";
--> statement-breakpoint
ALTER TABLE "notes" RENAME CONSTRAINT "workspace_notes_pkey" TO "notes_pkey";
--> statement-breakpoint
ALTER TABLE "user_preferences" RENAME CONSTRAINT "workspace_preferences_pkey" TO "user_preferences_pkey";
--> statement-breakpoint
ALTER TABLE "calendar_events" RENAME CONSTRAINT "workspace_events_owner_id_users_id_fk" TO "calendar_events_owner_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "calendar_events" RENAME CONSTRAINT "workspace_events_task_id_tasks_id_fk" TO "calendar_events_task_id_tasks_id_fk";
--> statement-breakpoint
ALTER TABLE "notes" RENAME CONSTRAINT "workspace_notes_owner_id_users_id_fk" TO "notes_owner_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "notes" RENAME CONSTRAINT "workspace_notes_project_id_projects_id_fk" TO "notes_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "user_preferences" RENAME CONSTRAINT "workspace_preferences_user_id_users_id_fk" TO "user_preferences_user_id_users_id_fk";
