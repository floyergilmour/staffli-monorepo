import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { Environment } from "../env"
import {
  insertShippingAddressSchema,
  shipping_addresses
} from "../db/schema/shipping_address"
import { orders } from "../db/schema/orders"
import { order_lines } from "../db/schema/order_lines"
import { CartItemSchema } from "@staffli/commons/schemas/cart-item"
import { database } from "../db"
import { z } from "zod"
import { Preferences } from "@staffli/commons/schemas/preference"
import { coverImageTask } from "../trigger/cover-image-task"
import { generateImageTask } from "../trigger/generate-image-task"
import { generatePdfTask } from "../trigger/generate-pdfs-task"
import { createPaymentService } from "../services/stripe"
import { stripeClient } from "../clients/stripe-client"
import { configure } from "@trigger.dev/sdk/v3"
import { OrderError } from "../errors/OrderError"
import { fromStripePaymentStatus, NewPayment, payments } from "../db/schema/payment"

const FIFTEEN_SECONDS: number = 1 * 1000 * 15

export function getPromptFromPreferences(preferences: Preferences): string {
  return `Create a coloring book page featuring ${preferences.characters} in a ${preferences.theme} setting. Make it ${preferences.style} and suitable for children.`
}

const app = new Hono<{ Bindings: Environment }>().post(
  "/",
  zValidator(
    "json",
    z.object({
      cartItems: z.array(CartItemSchema),
      shippingAddress: insertShippingAddressSchema
    })
  ),
  async (c) => {
    const { cartItems, shippingAddress } = c.req.valid("json")

    configure({
      accessToken: c.env.TRIGGER_SECRET_KEY
    })

    const stripe = stripeClient(c.env.STRIPE_SECRET_KEY)
    const paymentService = createPaymentService(stripe)
    const db = database(c.env.DATABASE_URL)

    try {
      const amount: number = cartItems.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0
      )
      const currency = cartItems[0].currency

      const { orderId, paymentIntent } = await db.transaction(async (tx) => {
        const [order] = await tx
          .insert(orders)
          .values({
            orderStatus: "pending",
            totalAmount: amount,
            currency: currency
          })
          .returning()

        const paymentIntent = await paymentService.createPaymentIntent({
          amount,
          currency: currency,
          orderId: order.id
        })

        console.log("Payment intent created:", paymentIntent.id)

        const newPayment: NewPayment = {
          paymentIntentId: paymentIntent.id,
          orderId: order.id,
          paymentStatus: fromStripePaymentStatus(paymentIntent.status),
          amountMinor: amount,
          currency: currency,
        }

        await tx
          .insert(payments)
          .values(newPayment)
          .returning()

        const NOW = Date.now()

        if (!order) {
          throw new OrderError("MissingOrder", "Failed to create order", 400)
        }

        for (let cartIndex = 0; cartIndex < cartItems.length; cartIndex++) {
          const item = cartItems[cartIndex]

          const [order_line] = await tx
            .insert(order_lines)
            .values({
              orderId: order.id,
              productId: item.product_id,
              productName: item.product_name,
              quantity: item.quantity,
              amountMinor: item.price,
              currency: item.currency,
              customerPrompt: getPromptFromPreferences(item.preferences),
              numberOfImages: item.preferences.number_of_images,
              recipientName: item.preferences.recipientName
            })
            .returning()

          coverImageTask.trigger(
            {
              env: c.env,
              preferences: item?.preferences,
              orderId: order.id,
              orderLineId: order_line.id
            },
            {
              ttl: "10h",
              queue: {
                name: "cover-images",
                concurrencyLimit: 1
              },
              delay: new Date(NOW + FIFTEEN_SECONDS * cartIndex)
            }
          )

          Array(item?.preferences.number_of_images)
            .fill(null)
            .forEach((_, index) => {
              generateImageTask.trigger(
                {
                  env: c.env,
                  preferences: item?.preferences,
                  orderId: order.id,
                  orderLineId: order_line.id,
                  index: index
                },
                {
                  ttl: "10h",
                  queue: {
                    name: "generate-images",
                    concurrencyLimit: 1
                  },
                  delay: new Date(NOW + FIFTEEN_SECONDS * index)
                }
              )
            })
        }
        generatePdfTask.trigger(
          { env: c.env, orderId: order.id },
          {
            ttl: "2h",
            queue: {
              name: "generate-pdfs",
              concurrencyLimit: 1
            },
            delay: new Date(NOW + FIFTEEN_SECONDS * 5)
          }
        )

        await tx
          .insert(shipping_addresses)
          .values({
            ...shippingAddress,
            orderId: order.id
          })
          .returning()

        console.log("Order created:", order)

        return {
          orderId: order.id,
          paymentIntent: paymentIntent
        }
      })

      if (!paymentIntent.client_secret) {
        throw new OrderError(
          "MissingPaymentIntent",
          "Failed to create payment intent",
          400
        )
      }

      return c.json(
        {
          orderId: orderId,
          amount: amount,
          clientSecret: paymentIntent.client_secret
        },
        201
      )
    } catch (error) {
      console.error("Order creation error:", error)
      if (error instanceof OrderError) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          error.statusCode
        )
      }

      if (error instanceof Error) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          400
        )
      }

      return c.json(
        {
          name: "Failed to create order",
          message:
            error instanceof Error ? error.message : "Unknown error occurred"
        },
        500
      )
    }
  }
)

export default app
