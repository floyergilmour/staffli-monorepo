import { integer, pgTable, serial, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS } from "../datetime-fields"
import { relations } from "drizzle-orm"
import { images } from "./images"

const randomUUID = () => crypto.randomUUID()

const generateRandomId = () => randomUUID().toString()

export const order_lines = pgTable("order_lines", {
  id: text()
    .primaryKey()
    .$defaultFn(() => generateRandomId()),
  orderId: serial()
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
export const selectOrderLinesSchema = createSelectSchema(order_lines)

export type OrderLine = typeof order_lines.$inferSelect
export type NewOrderLine = typeof order_lines.$inferInsert

export const orderLineRelations = relations(order_lines, ({ many, one }) => ({
  images: many(images),
  order: one(orders, {
    fields: [order_lines.orderId],
    references: [orders.id]
  })
}))
