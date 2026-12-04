CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "account_provider_subject" UNIQUE("provider_id","account_id")
);
--> statement-breakpoint
CREATE TABLE "rate_limit" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "rate_limit_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_audit_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text,
	"target_user_id" text,
	"action" text NOT NULL,
	"target_id" text,
	"detail" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_role" (
	"user_id" text PRIMARY KEY NOT NULL,
	"role" text NOT NULL,
	"granted_by" text NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_role_admin" CHECK ("app_role"."role" = 'admin')
);
--> statement-breakpoint
CREATE TABLE "assessment_attempt" (
	"user_id" text NOT NULL,
	"id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"assessment_id" text NOT NULL,
	"revision" integer NOT NULL,
	"correct" integer NOT NULL,
	"total" integer NOT NULL,
	"scored_by" text NOT NULL,
	"source" text NOT NULL,
	"course_epoch" integer NOT NULL,
	"submitted_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assessment_attempt_user_id_id_pk" PRIMARY KEY("user_id","id"),
	CONSTRAINT "assessment_attempt_score" CHECK ("assessment_attempt"."revision" >= 1 and "assessment_attempt"."correct" >= 0 and "assessment_attempt"."total" >= 1 and "assessment_attempt"."correct" <= "assessment_attempt"."total"),
	CONSTRAINT "assessment_attempt_epoch" CHECK ("assessment_attempt"."course_epoch" >= 0),
	CONSTRAINT "assessment_attempt_source" CHECK ("assessment_attempt"."source" in ('app', 'import') and "assessment_attempt"."scored_by" in ('server', 'client'))
);
--> statement-breakpoint
CREATE TABLE "course_state" (
	"user_id" text NOT NULL,
	"course_id" text NOT NULL,
	"epoch" integer DEFAULT 0 NOT NULL,
	"last_lesson_id" text,
	"last_activity_at" timestamp with time zone,
	"first_activity_at" timestamp with time zone,
	"reset_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_state_user_id_course_id_pk" PRIMARY KEY("user_id","course_id"),
	CONSTRAINT "course_state_epoch" CHECK ("course_state"."epoch" >= 0)
);
--> statement-breakpoint
CREATE TABLE "learning_operation_receipt" (
	"user_id" text NOT NULL,
	"op_id" uuid NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "learning_operation_receipt_user_id_op_id_pk" PRIMARY KEY("user_id","op_id")
);
--> statement-breakpoint
CREATE TABLE "learning_path" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"origin" text NOT NULL,
	"seed_key" text,
	"created_by" text,
	"updated_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	CONSTRAINT "learning_path_slug_unique" UNIQUE("slug"),
	CONSTRAINT "learning_path_seed_key_unique" UNIQUE("seed_key"),
	CONSTRAINT "learning_path_slug" CHECK ("learning_path"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length("learning_path"."slug") <= 160),
	CONSTRAINT "learning_path_text" CHECK (length("learning_path"."name") between 1 and 120 and length("learning_path"."description") <= 4000),
	CONSTRAINT "learning_path_status" CHECK ("learning_path"."status" in ('draft', 'published', 'archived') and "learning_path"."version" >= 1),
	CONSTRAINT "learning_path_origin" CHECK ("learning_path"."origin" in ('admin', 'seed', 'import', 'suggestion') and ("learning_path"."seed_key" is not null) = ("learning_path"."origin" = 'seed'))
);
--> statement-breakpoint
CREATE TABLE "learning_path_course" (
	"path_id" uuid NOT NULL,
	"course_id" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "learning_path_course_path_id_course_id_pk" PRIMARY KEY("path_id","course_id"),
	CONSTRAINT "learning_path_course_position" UNIQUE("path_id","position"),
	CONSTRAINT "learning_path_course_position_range" CHECK ("learning_path_course"."position" between 0 and 39)
);
--> statement-breakpoint
CREATE TABLE "lesson_completion" (
	"user_id" text NOT NULL,
	"course_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"completed" boolean NOT NULL,
	"changed_at" timestamp with time zone NOT NULL,
	"op_id" uuid NOT NULL,
	"source" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_completion_user_id_course_id_lesson_id_pk" PRIMARY KEY("user_id","course_id","lesson_id"),
	CONSTRAINT "lesson_completion_source" CHECK ("lesson_completion"."source" in ('app', 'import'))
);
--> statement-breakpoint
CREATE TABLE "path_suggestion" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"course_ids" text[] NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"converted_path_id" uuid,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "path_suggestion_name" CHECK (length("path_suggestion"."name") between 1 and 120 and length("path_suggestion"."description") <= 4000),
	CONSTRAINT "path_suggestion_courses" CHECK (cardinality("path_suggestion"."course_ids") between 1 and 40),
	CONSTRAINT "path_suggestion_status" CHECK ("path_suggestion"."status" in ('open', 'dismissed', 'converted'))
);
--> statement-breakpoint
CREATE TABLE "saved_learning_path" (
	"user_id" text NOT NULL,
	"path_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_learning_path_user_id_path_id_pk" PRIMARY KEY("user_id","path_id")
);
--> statement-breakpoint
CREATE TABLE "user_preference" (
	"user_id" text PRIMARY KEY NOT NULL,
	"interests" text[] DEFAULT '{}' NOT NULL,
	"experience_level" text,
	"goals" text[] DEFAULT '{}' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_preference_version" CHECK ("user_preference"."version" >= 1),
	CONSTRAINT "user_preference_experience" CHECK ("user_preference"."experience_level" in ('Foundations', 'Applied', 'Advanced'))
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_audit_event" ADD CONSTRAINT "admin_audit_event_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_audit_event" ADD CONSTRAINT "admin_audit_event_target_user_id_user_id_fk" FOREIGN KEY ("target_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_role" ADD CONSTRAINT "app_role_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_state" ADD CONSTRAINT "course_state_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_operation_receipt" ADD CONSTRAINT "learning_operation_receipt_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_path" ADD CONSTRAINT "learning_path_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_path" ADD CONSTRAINT "learning_path_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_path_course" ADD CONSTRAINT "learning_path_course_path_id_learning_path_id_fk" FOREIGN KEY ("path_id") REFERENCES "public"."learning_path"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_completion" ADD CONSTRAINT "lesson_completion_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "path_suggestion" ADD CONSTRAINT "path_suggestion_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "path_suggestion" ADD CONSTRAINT "path_suggestion_converted_path_id_learning_path_id_fk" FOREIGN KEY ("converted_path_id") REFERENCES "public"."learning_path"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "path_suggestion" ADD CONSTRAINT "path_suggestion_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_learning_path" ADD CONSTRAINT "saved_learning_path_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_learning_path" ADD CONSTRAINT "saved_learning_path_path_id_learning_path_id_fk" FOREIGN KEY ("path_id") REFERENCES "public"."learning_path"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preference" ADD CONSTRAINT "user_preference_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "admin_audit_event_retention" ON "admin_audit_event" USING btree ("at");--> statement-breakpoint
CREATE INDEX "assessment_attempt_history" ON "assessment_attempt" USING btree ("user_id","submitted_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "assessment_attempt_latest" ON "assessment_attempt" USING btree ("user_id","course_id","course_epoch","assessment_id","submitted_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "path_suggestion_by_user" ON "path_suggestion" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "saved_learning_path_by_path" ON "saved_learning_path" USING btree ("path_id");