import { pgTable, text } from "drizzle-orm/pg-core"

import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS } from "../datetime-fields"
import { z } from "zod"
import { relations } from "drizzle-orm"

export const shipping_addresses = pgTable("shipping_addresses", {
  id: text("id")
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  orderId: text("order_id")
    .$defaultFn(() => crypto.randomUUID().toString())
    .notNull()
    .references(() => orders.id),
  first_name: text("first_name").notNull(),
  last_name: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  street: text("street").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  country: text("country").notNull(),
  ...DATETIME_FIELDS
})

export const insertShippingAddressSchema =
  createInsertSchema(shipping_addresses)
export const selectShippingAddressSchema = createSelectSchema(
  shipping_addresses
).extend({
  email: z.string().email()
})

export type ShippingAddress = typeof shipping_addresses.$inferSelect
export type NewShippingAddress = typeof shipping_addresses.$inferInsert

export const shippingAddressRelations = relations(
  shipping_addresses,
  ({ one }) => ({
    order: one(orders, {
      fields: [shipping_addresses.orderId],
      references: [orders.id]
    })
  })
)
