import { Hono } from "hono"
import { Environment } from "../env"
import Stripe from "stripe"
import { stripePaymentIntent } from "../trigger/stripe-payment-intent"
import { configure } from "@trigger.dev/sdk/v3"

const app = new Hono<{ Bindings: Environment }>().post("/", async (c) => {
  const { STRIPE_SECRET_KEY, STRIPE_SIGNING_SECRET } = c.env
  const stripe = new Stripe(STRIPE_SECRET_KEY)
  const signature = c.req.raw.headers.get("stripe-signature")
  try {
    if (!signature) {
      return c.text("", 400)
    }

    configure({
      accessToken: c.env.TRIGGER_SECRET_KEY
    })

    const body = await c.req.text()
    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      STRIPE_SIGNING_SECRET
    )
    switch (event.type) {
      case "payment_intent.succeeded": {
        console.log(`${event.type} event received. Processing`, event.data.object)
        await stripePaymentIntent.trigger({
          env: c.env,
          stripeSession: event.data.object
        })

        console.log(`${event.type} event received. Registered task`, event.data.object)
        return c.text("success", 201)
      }
      default: {
        console.log(`${event.type} event received. Skipping it`, event.data.object)
        break
      }
    }
    return c.text("success", 201)
  } catch (error) {
    console.error(error)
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
})

export default app
