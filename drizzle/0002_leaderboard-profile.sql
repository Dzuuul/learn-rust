CREATE TABLE "leaderboard_profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"nickname" text NOT NULL,
	"visible" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "leaderboard_profile" ADD CONSTRAINT "leaderboard_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "leaderboard_profile_nickname_lower_idx" ON "leaderboard_profile" USING btree (lower("nickname"));