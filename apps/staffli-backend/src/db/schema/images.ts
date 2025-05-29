import { integer, pgTable, text, unique } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS, dateTransformer, nullableDateTransformer } from "../datetime-fields"
import { z } from "zod"
import { order_lines } from "./order_lines"
import { relations } from "drizzle-orm"


export const ImageTypeSchema = z.enum(["front_cover", "back_cover", "internal"])

export const ReviewStatusSchema = z.enum(["pending", "approved", "rejected"])

// Infer the TypeScript type from the schema
export type ImageType = z.infer<typeof ImageTypeSchema>
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>
export const images = pgTable(
  "images",
  {
    id: text()
      .$defaultFn(() => crypto.randomUUID().toString())
      .primaryKey(),
    orderId: text()
      .$defaultFn(() => crypto.randomUUID().toString())
      .notNull()
      .references(() => orders.id),
    orderLineId: text()
      .notNull()
      .references(() => order_lines.id),
    imageIndex: integer().notNull(),
    originalUrl: text(),
    storageUrl: text(),
    prompt: text().notNull(),
    type: text().notNull(),
    reviewStatus: text("review_status").notNull().default("pending"),
    ...DATETIME_FIELDS
  },
  (table) => {
    return {
      // Composite unique constraint. Allows images to be used in multiple books, but not for an image to be reused inside a book.
      unique_image: unique().on(
        table.orderId,
        table.orderLineId,
        table.imageIndex
      )
    }
  }
)

export const insertImagesSchema = createInsertSchema(images).extend({
  reviewStatus: ReviewStatusSchema
})
export const selectImagesSchema = createSelectSchema(images).extend({
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer,
  type: ImageTypeSchema,
  reviewStatus: ReviewStatusSchema
})


export type NewImage = z.infer<typeof insertImagesSchema>
export type Image = z.infer<typeof selectImagesSchema>

export const imageRelations = relations(images, ({ one }) => ({
  order_lines: one(order_lines, {
    fields: [images.orderLineId],
    references: [order_lines.id]
  }),
  order: one(orders, {
    fields: [images.orderId],
    references: [orders.id]
  })
}))
