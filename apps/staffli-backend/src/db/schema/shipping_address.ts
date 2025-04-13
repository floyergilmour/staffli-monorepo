import { pgTable, text } from "drizzle-orm/pg-core"

import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { orders } from "./orders"
import { DATETIME_FIELDS, dateTransformer, nullableDateTransformer } from "../datetime-fields"
import { z } from "zod"
import { relations } from "drizzle-orm"

export const shipping_addresses = pgTable("shipping_addresses", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  orderId: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .notNull()
    .references(() => orders.id),
  first_name: text().notNull(),
  last_name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull(),
  street: text().notNull(),
  city: text().notNull(),
  state: text().notNull(),
  zip: text().notNull(),
  country: text().notNull(),
  ...DATETIME_FIELDS
})

export const insertShippingAddressSchema = createInsertSchema(
  shipping_addresses
).extend({
  email: z.string().email(),
  country: z.string().length(2),
})
export const selectShippingAddressSchema =
  createSelectSchema(shipping_addresses).extend({
    createdAt: dateTransformer,
    updatedAt: dateTransformer,
    deletedAt: nullableDateTransformer,
  })


export type NewShippingAddress = z.infer<typeof insertShippingAddressSchema>
export type ShippingAddress = z.infer<typeof selectShippingAddressSchema>

export const shippingAddressRelations = relations(
  shipping_addresses,
  ({ one }) => ({
    order: one(orders, {
      fields: [shipping_addresses.orderId],
      references: [orders.id]
    })
  })
)
