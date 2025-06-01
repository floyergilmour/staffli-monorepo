import { task } from "@trigger.dev/sdk/v3"
import stripe from "stripe"
import { eq } from "drizzle-orm"
import { Environment } from "../env"
import { database } from "../db"
import { fromStripePaymentStatus, payments, UpdatePayment } from "../db/schema/payment"
import dayjs from "dayjs"
import { TriggerError } from "../errors/TriggerError"
import { DataIntegrityError } from "../errors/DataIntegrityError"
import { generatePdfTask } from "./generate-pdfs-task"
import { generateImageTask } from "./generate-image-task"
import { generateTextArray } from "../services/openai-service"
import { images } from "../db/schema/images"
import { OrdersService } from "../services/ordersService"
import { orderConfirmationEmailTask } from "./order-confirmation-email-task"
import { coverImageTask } from "./cover-image-task"

const TWENTY_SECONDS = 20 * 1000
const SIX_MINUTES = 6 * 60 * 1000

/**
 * This task is triggered when a Stripe checkout session is completed.
 * It updates the order with the Stripe payment ID and triggers the generate-image-task for each preference.
 * When the cover images have been generated, it triggers the order confirmation email task.
 * After all images are generated, it triggers the generate-pdfs-task.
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
    const NOW = Date.now()
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const stripeIntent = payload.stripeSession
    const orderService = new OrdersService(db)

    if (!stripeIntent.id) {
      throw new TriggerError(
        "MissingStripePaymentIntent",
        "Payment intent is null",
        422
      )
    }

    const paymentIntentId = stripeIntent.id
    const paymentStatus = fromStripePaymentStatus(stripeIntent.status)
    const paidAt: Date = dayjs(stripeIntent.created * 1000).toDate() // Denoted in seconds, we need to convert to ms

    const updatedPayment: UpdatePayment = {
      paymentStatus: paymentStatus,
      paidAt: paidAt
    }

    const orderId = await db.transaction(async (tx) => {
      const transactions = await tx
        .update(payments)
        .set(updatedPayment)
        .where(eq(payments.paymentIntentId, paymentIntentId))
        .returning()

      if(transactions.length !== 0 && !transactions[0]){
        throw new DataIntegrityError(
          "MultiplePaymentsFound",
          `Found ${transactions.length} of payments for paymentIntentId ${paymentIntentId}. Only one payment should be found.`,
          422
        )
      }
      return transactions[0].orderId
    })


    const enhancedOrder = await orderService.getOrder(orderId)
    const lines = enhancedOrder.lines

    if(!lines) {
      throw new DataIntegrityError(
        "OrderLineNotFoundError",
        `Could not find order line for orderId ${orderId}`,
        422,
      )
    }

      const coverImageTaskInputs = lines.map((line, orderLineIndex) => {
      const preferences = line.preference

      return {
        payload: {
          env: env,
          preferences: preferences,
          orderId: line.orderLines.orderId,
          orderLineId: line.orderLines.id
        },
        options: {
          ttl: "10h",
          queue: {
            name: "cover-images",
            concurrencyLimit: 1
          },
          delay: new Date(NOW + TWENTY_SECONDS * orderLineIndex)
        }

      }
    })

    await coverImageTask.batchTriggerAndWait(coverImageTaskInputs)
    await orderConfirmationEmailTask.trigger({ orderId: orderId, env: env})

    for (let orderLineIndex = 0; orderLineIndex < lines.length; orderLineIndex++){
      const line = lines[orderLineIndex]

      const imagesToGenerate = env.IS_PRODUCTION ? line.orderLines.numberOfImages : 2

      const promptSpec = `Generate ${imagesToGenerate} prompts for images fulfilling these preferences: ${line.orderLines.customerPrompt}. Aim for simplicity and variety, don't be afraid to stretch or tweak the concepts. Keep the language simple and practical, avoid being abstract or poetic. This should be the last sentence of each prompt: "The style is black and white line-art, with no shading, no gray tones, and no solid areas of color or black — only outlines."`
      const prompts = await generateTextArray(env, promptSpec)

      await db.insert(images).values(
        prompts.map((prompt, imageIndex) => ({
          orderId: line.orderLines.orderId,
          orderLineId: line.orderLines.id,
          imageIndex,
          prompt,
          type: "internal",
          storageUrl: null,
          generatedAt: null,
          originalUrl: null,
        }))
      )

      const generateImageTaskInputs = prompts.map((_, index) => ({
        payload:
          {
            env: env,
            orderLineId: line.orderLines.id,
            index: index
          },
          options: {
            ttl: "10h",
            queue: {
              name: "generate-images",
              concurrencyLimit: 1
            }
          }
      })
    )

    await generateImageTask.batchTriggerAndWait(generateImageTaskInputs)

    await generatePdfTask.triggerAndWait(
      { env: env, orderId: orderId },
      {
        ttl: "2h",
        queue: {
          name: "generate-pdfs",
          concurrencyLimit: 1
        }
      }
    )

    return {
      orderId: orderId
    }
  }
}})
