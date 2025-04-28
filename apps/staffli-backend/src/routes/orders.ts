import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { ENV_VARS, Environment } from "../env"
import {
  insertShippingAddressSchema,
  shipping_addresses
} from "../db/schema/shipping_address"
import { insertOrderSchema, orders } from "../db/schema/orders"
import { order_lines } from "../db/schema/order_lines"
import { CartItemSchema } from "@staffli/commons/schemas/cart-item"
import { database } from "../db"
import { z } from "zod"
import { coverImageTask } from "../trigger/cover-image-task"
import { createPaymentService } from "../services/stripe"
import { stripeClient } from "../clients/stripe-client"
import { configure } from "@trigger.dev/sdk/v3"
import { OrderError } from "../errors/OrderError"
import { fromStripePaymentStatus, NewPayment, payments } from "../db/schema/payment"
import generatePromptFromPreferences from "@staffli/commons/utils/prompt-generator"
import { OrdersService } from "../services/ordersService"
import { NewPreference, preferences } from "../db/schema/preferences"

const FIFTEEN_SECONDS: number = 1 * 1000 * 15

const app = new Hono<{ Bindings: Environment }>().post(
  "/",
  zValidator(
    "json",
    z.object({
      userId: insertOrderSchema.shape.userId,
      cartItems: z.array(CartItemSchema),
      shippingAddress: insertShippingAddressSchema
    })
  ),
  async (c) => {
    const { cartItems, shippingAddress, userId } = c.req.valid("json")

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
            userId: userId,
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

          const prompt = generatePromptFromPreferences({
            characters: item.preferences.characters,
            theme: item.preferences.theme,
            style: item.preferences.style,
          })

          const [order_line] = await tx
            .insert(order_lines)
            .values({
              orderId: order.id,
              productId: item.product_id,
              productName: item.product_name,
              quantity: item.quantity,
              amountMinor: item.price,
              currency: item.currency,
              customerPrompt: prompt,
              numberOfImages: item.preferences.number_of_images,
              recipientName: item.preferences.title
            })
            .returning()

          const pref ={
            orderLineId: order_line.id,
            prompt: prompt,
            title: item.preferences.title,
            theme: item.preferences.theme,
            characters: item.preferences.characters,
            style: item.preferences.style,
            number_of_images: item.preferences.number_of_images
          } satisfies NewPreference

          await tx
            .insert(preferences)
            .values(pref)
            .returning()

          await coverImageTask.trigger(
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
        }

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
          error.status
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
).get(
  "/",
  async (c) => {
    const env = ENV_VARS(c.env)
    const db = database(env.DATABASE_URL)
    const orderService = new OrdersService(db)
    try {
      const enrichedOrders = await orderService.getOrders()
      return c.json({
        data: enrichedOrders
      }, 201)
    } catch (error) {
      console.error("Order creation error:", error)
      if (error instanceof OrderError) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          error.status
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
          name: "Failed to fetch orders",
          message:
            error instanceof Error ? error.message : "Unknown error occurred"
        },
        500
      )
    }

  }
)

export default app
