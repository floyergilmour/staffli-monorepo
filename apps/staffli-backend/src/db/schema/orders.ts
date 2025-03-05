import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { DATETIME_FIELDS } from "../datetime-fields"
import { relations } from "drizzle-orm"
import { images } from "./images"
import { order_lines } from "./order_lines"
import { shipping_addresses } from "./shipping_address"

export const orders = pgTable("orders", {
  id: text("id")
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  customerEmail: text("customer_email").notNull(),
  customerName: text("customer_name").notNull(),
  orderStatus: text("order_status").notNull().default("pending"),
  totalAmount: integer("total_amount").notNull(),
  stripePaymentId: text("stripe_payment_id"),
  paymentIntentId: text(),
  cloudprinterOrderId: text("cloudprinter_order_id"),
  ...DATETIME_FIELDS
})

export const insertOrderSchema = createInsertSchema(orders)
export const selectOrderSchema = createSelectSchema(orders)

export type Order = typeof orders.$inferSelect
export type NewOrder = typeof orders.$inferInsert

export const orderRelations = relations(orders, ({ many, one }) => ({
  orderLines: many(order_lines),
  shippingAddress: one(shipping_addresses, {
    fields: [orders.id],
    references: [shipping_addresses.orderId]
  }),
  images: many(images)
}))
