ALTER TABLE "images" ALTER COLUMN "id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "images" ALTER COLUMN "order_id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "order_lines" ALTER COLUMN "order_id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "shipping_addresses" ALTER COLUMN "id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "shipping_addresses" ALTER COLUMN "order_id" SET DATA TYPE uuid;