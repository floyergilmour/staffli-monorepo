import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import { DATETIME_FIELDS, dateTransformer, nullableDateTransformer } from "../datetime-fields"
import { relations } from "drizzle-orm"
import { orders } from "./orders"
import { z } from "zod"
import { Stripe } from "stripe"

const PaymentStatusSchema = z
  .enum(["succeeded", "pending", "failed", "cancelled"])
  .nullable()

type PaymentStatus = z.infer<typeof PaymentStatusSchema>
export const payments = pgTable("payments", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  paymentIntentId: text().unique(),
  orderId: text()
    .notNull()
    .references(() => orders.id),
  paymentStatus: text(),
  amountMinor: integer(),
  currency: text(),
  chargeId: text(),
  paidAt: timestamp({ mode: "date" }),
  ...DATETIME_FIELDS
})

export const insertPaymentSchema = createInsertSchema(payments).extend({
  paymentStatus: PaymentStatusSchema
})
export const selectPaymentSchema = createSelectSchema(payments).extend({
  paidAt: nullableDateTransformer,
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer,
})

export const updatePaymentSchema = insertPaymentSchema.pick({
  paymentStatus: true,
  paidAt: true
})

export type Payment = z.infer<typeof selectPaymentSchema>
export type NewPayment = z.infer<typeof insertPaymentSchema>
export type UpdatePayment = z.infer<typeof updatePaymentSchema>

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id]
  })
}))

export function fromStripePaymentStatus(
  stripePaymentStatus: Stripe.PaymentIntent.Status
): PaymentStatus {
  switch (stripePaymentStatus) {
    case "succeeded":
      return "succeeded"
    case "processing":
    case "requires_action":
    case "requires_capture":
    case "requires_confirmation":
    case "requires_payment_method":
      return "pending"
    case "canceled":
      return "cancelled"
    default:
      return null
  }
}
