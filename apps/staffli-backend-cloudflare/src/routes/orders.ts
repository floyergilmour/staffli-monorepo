import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { Environment } from "../env"
import {
  insertShippingAddressSchema,
  shipping_addresses
} from "../db/schema/shipping_address"
import { orders } from "../db/schema/orders"
import { order_lines } from "../db/schema/order_lines"
import { eq } from "drizzle-orm"
import { CartItemSchema } from "@staffli/commons/schemas/cart-item"
import { database } from "../db"
import { z } from "zod"
import { Preferences } from "@staffli/commons/schemas/preference"
import { coverImageTask } from "../trigger/cover-image-task"
import { generateImageTask } from "../trigger/generate-image-task"
import { generatePdfTask } from "../trigger/generate-pdfs-task"
import { createPaymentService } from "../services/stripe"
import { stripeClient } from "../clients/stripe-client"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { configure } from "@trigger.dev/sdk/v3";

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
      accessToken: c.env.TRIGGER_SECRET_KEY,
    });

    const stripe = stripeClient(c.env.STRIPE_SECRET_KEY)
    const paymentService = createPaymentService(stripe)
    const db = database(c.env.DATABASE_URL)
    const bucketClient = new GCPStorageClient({
      keyFilename: c.env.GCP_KEY_FILENAME,
      projectId: c.env.GCP_PROJECT_ID,
      bucketName: c.env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)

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
            customerEmail: shippingAddress.email,
            customerName: `${shippingAddress.first_name} ${shippingAddress.last_name}`,
            orderStatus: "pending",
            totalAmount: amount
          })
          .returning()

        const NOW = Date.now()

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

          await coverImageTask.trigger(
            {
              bucketService: bucketService,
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
                  bucketService: bucketService,
                  db: db,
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
          {bucketService: bucketService, db: db, orderId: order.id },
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

        const paymentIntent = await paymentService.createPaymentIntent({
          amount,
          currency: currency,
          orderId: order.id
        })

        console.log("Payment intent created:", paymentIntent.id)

        await tx
          .update(orders)
          .set({ paymentIntentId: paymentIntent.id })
          .where(eq(orders.id, order.id))

        return {
          orderId: order.id,
          paymentIntent: paymentIntent
        }
      })

      if(!paymentIntent.client_secret) {
        return c.json(
          {
            error: "Failed to create order",
            message: "Failed to create payment intent"
          },
          500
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
      return c.json(
        {
          error: "Failed to create order",
          message:
            error instanceof Error ? error.message : "Unknown error occurred"
        },
        500
      )
    }
  }
)

export default app
