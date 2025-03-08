import { task } from "@trigger.dev/sdk/v3"
import stripe from "stripe"
import { eq } from "drizzle-orm"
import { Environment } from "../env"
import { database } from "../db"
import { fromStripePaymentStatus, payments, UpdatePayment } from "../db/schema/payment"
import dayjs from "dayjs"

/**
 * This task is triggered when a Stripe checkout session is completed.
 * It updates the order with the Stripe payment ID and triggers the generate-image-task for each preference.
 * @param payload - The payload of the task.
 * @param payload.env - Env variable
 * @param payload.stripeSession - The Stripe session object.
 * @returns void
 */
export const stripePaymentIntent = task({
  id: "stripe-payment-intent",
  run: async (payload: {
    stripeSession: stripe.PaymentIntent
    env: Environment
  }) => {
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const stripeIntent = payload.stripeSession

    if (!stripeIntent.id) {
      throw new Error("Payment intent is null")
    }

    const paymentIntentId = stripeIntent.id
    const paymentStatus = fromStripePaymentStatus(stripeIntent.status)
    const paidAt: Date = dayjs(stripeIntent.created * 1000).toDate() // Denoted in seconds, we need to convert to ms

    const updatedPayment: UpdatePayment = {
      paymentStatus: paymentStatus,
      paidAt: paidAt
    }

    await db.transaction(async (tx) => {
      await tx
        .update(payments)
        .set(updatedPayment)
        .where(eq(payments.paymentIntentId, paymentIntentId))
        .returning()
    })
    // TODO: use the orderlines to generate images
    //   const lines = await tx
    //     .select({
    //       order_line: getTableColumns(order_lines)
    //     })
    //     .from(orders)
    //     .innerJoin(order_lines, eq(order_lines.orderId, orders.id))
    //     .where(eq(orders.id, order.id))
    //     .execute()
    // })
  }
})
