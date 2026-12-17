CREATE TABLE "students" (
	"id" serial PRIMARY KEY,
	"roll_number" text NOT NULL UNIQUE,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"date_of_birth" date,
	"gender" text DEFAULT 'unspecified' NOT NULL,
	"program" text NOT NULL,
	"year_of_study" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"gpa" numeric(3,2),
	"enrollment_date" date,
	"guardian_name" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_by" text NOT NULL,
	"updated_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "students_program_idx" ON "students" ("program");--> statement-breakpoint
CREATE INDEX "students_status_idx" ON "students" ("status");