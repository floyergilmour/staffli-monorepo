import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS, dateTransformer, nullableDateTransformer } from "../datetime-fields"
import { relations } from "drizzle-orm"
import { images } from "./images"
import { z } from "zod"
import { preferences } from "./preferences"

export const order_lines = pgTable("order_lines", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  orderId: text()
    .notNull()
    .references(() => orders.id),
  productId: text().notNull(),
  productName: text().notNull(),
  quantity: integer().notNull(),
  amountMinor: integer().notNull(),
  currency: text().notNull(),
  customerPrompt: text().notNull(),
  numberOfImages: integer().notNull(),
  recipientName: text(),
  coverPdfUrl: text(),
  blockPdfUrl: text(),
  ...DATETIME_FIELDS
})

export const insertOrderLinesSchema = createInsertSchema(order_lines)
export const selectOrderLinesSchema = createSelectSchema(order_lines).extend({
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer,
})


export type NewOrderLine = z.infer<typeof insertOrderLinesSchema>
export type OrderLine = z.infer<typeof selectOrderLinesSchema>

export const orderLineRelations = relations(order_lines, ({ many, one }) => ({
  images: many(images),
  order: one(orders, {
    fields: [order_lines.orderId],
    references: [orders.id]
  }),
  preference: one(preferences, {
    fields: [order_lines.id],
    references: [preferences.orderLineId]
  })
}))
