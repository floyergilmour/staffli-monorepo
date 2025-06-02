CREATE TABLE IF NOT EXISTS "preferences" (
	"id" text PRIMARY KEY NOT NULL,
	"order_line_id" text NOT NULL,
	"prompt" text NOT NULL,
	"title" text NOT NULL,
	"theme" text NOT NULL,
	"characters" text[] DEFAULT ARRAY
    []::text[] NOT NULL,
	"style" text NOT NULL,
	"number_of_images" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "previews" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"prompt" text NOT NULL,
	"storage_url" text NOT NULL,
	"title" text NOT NULL,
	"theme" text NOT NULL,
	"characters" text[] DEFAULT ARRAY
    []::text[] NOT NULL,
	"style" text NOT NULL,
	"number_of_images" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "users" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "users" CASCADE;--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT "orders_user_id_users_user_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "preferences" ADD CONSTRAINT "preferences_order_line_id_order_lines_id_fk" FOREIGN KEY ("order_line_id") REFERENCES "public"."order_lines"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
