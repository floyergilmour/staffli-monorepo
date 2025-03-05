import { pgTable, text, unique } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS } from "../datetime-fields"
import { z } from "zod"
import { order_lines } from "./order_lines"
import { relations } from "drizzle-orm"

//TODO: Implement images schema
export type ImageType = "front_cover" | "back_cover" | "internal"

export const images = pgTable(
  "images",
  {
    id: text("id")
      .$defaultFn(() => crypto.randomUUID().toString())
      .primaryKey(),
    orderId: text("order_id")
      .$defaultFn(() => crypto.randomUUID().toString())
      .notNull()
      .references(() => orders.id),
    orderLineId: text()
      .notNull()
      .references(() => order_lines.id),
    originalUrl: text("original_url").notNull(),
    storageUrl: text("storage_url").notNull(),
    prompt: text("prompt").notNull(),
    type: text("type").notNull(),
    ...DATETIME_FIELDS
  },
  (table) => {
    return {
      // Composite unique constraint. Allows images to be used in multiple books, but not for an image to be reused inside a book.
      unique_image: unique().on(
        table.orderId,
        table.orderLineId,
        table.storageUrl
      )
    }
  }
)

export const insertImagesSchema = createInsertSchema(images)
export const selectImagesSchema = createSelectSchema(images)

export type Image = z.infer<typeof selectImagesSchema>
export type NewImage = z.infer<typeof insertImagesSchema>

export const imageRelations = relations(images, ({ one }) => ({
  author: one(order_lines, {
    fields: [images.orderLineId],
    references: [order_lines.id]
  })
}))
