import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { DATETIME_FIELDS, dateTransformer, nullableDateTransformer } from "../datetime-fields"
import { relations } from "drizzle-orm"
import { images } from "./images"
import { order_lines } from "./order_lines"
import { shipping_addresses } from "./shipping_address"
import { payments } from "./payment"
import { z } from "zod"

export const orders = pgTable("orders", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  userId: text(),
  orderStatus: text().notNull().default("pending"),
  totalAmount: integer().notNull(),
  currency: text().notNull(),
  cloudprinterOrderId: text("cloudprinter_order_id"),
  ...DATETIME_FIELDS
})

export const insertOrderSchema = createInsertSchema(orders)
export const selectOrderSchema = createSelectSchema(orders).extend({
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer,
})

export type NewOrder = z.infer<typeof insertOrderSchema>
export type Order = z.infer<typeof selectOrderSchema>

export const orderRelations = relations(orders, ({ many, one }) => ({
  orderLines: many(order_lines),
  shippingAddress: one(shipping_addresses, {
    fields: [orders.id],
    references: [shipping_addresses.orderId]
  }),
  images: many(images),
  payment: one(payments, {
    fields: [orders.id],
    references: [payments.orderId]
  })
}))
