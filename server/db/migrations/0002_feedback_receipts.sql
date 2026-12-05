CREATE TABLE "feedback_receipt" (
	"repository" text NOT NULL,
	"feedback_key" text NOT NULL,
	"issue_number" integer NOT NULL,
	"comment_hash" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "feedback_receipt_repository_feedback_key_issue_number_comment_hash_pk" PRIMARY KEY("repository","feedback_key","issue_number","comment_hash")
);
--> statement-breakpoint
CREATE INDEX "feedback_receipt_retention" ON "feedback_receipt" USING btree ("received_at");