ALTER TABLE "teachers" RENAME COLUMN "department" TO "notes";
--> statement-breakpoint
UPDATE "teachers" SET "notes" = '' WHERE "notes" IS NULL;
--> statement-breakpoint
ALTER TABLE "teachers" ALTER COLUMN "notes" SET DEFAULT '';
--> statement-breakpoint
ALTER TABLE "teachers" ALTER COLUMN "notes" SET NOT NULL;
