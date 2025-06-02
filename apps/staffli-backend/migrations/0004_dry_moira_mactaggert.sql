ALTER TABLE "images" DROP CONSTRAINT "images_orderId_orderLineId_storageUrl_unique";--> statement-breakpoint
ALTER TABLE "images" ALTER COLUMN "original_url" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "images" ALTER COLUMN "storage_url" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "images" ADD COLUMN "image_index" integer;
UPDATE "images"
SET "image_index" = CASE
  when right(storage_url, 11) = 'front_cover' then -1
  when right(storage_url, 10) = 'back_cover' then -2
  else to_number(split_part(storage_url, '_', 2), '99')
END;
ALTER TABLE "images" ALTER COLUMN "image_index" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "images" ADD COLUMN "review_status" text DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "images" ADD CONSTRAINT "images_orderId_orderLineId_imageIndex_unique" UNIQUE("order_id","order_line_id","image_index");