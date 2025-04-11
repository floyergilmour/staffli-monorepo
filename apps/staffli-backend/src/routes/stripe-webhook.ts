import { Hono } from "hono"
import { Environment } from "../env"
import Stripe from "stripe"
import { stripePaymentIntent } from "../trigger/stripe-payment-intent"
import { configure } from "@trigger.dev/sdk/v3"
import { Resend } from "resend"
import orderConfirmationHtml from "@staffli/transactional/email-templates"
import { database } from "../db"
import { OrdersService } from "../services/ordersService"
import { DataIntegrityError } from "../errors/DataIntegrityError"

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
        const stripeIntent = event.data.object
        await stripePaymentIntent.trigger({
          env: c.env,
          stripeSession: event.data.object
        })

        const db = database(c.env.DATABASE_URL)
        const orderService = new OrdersService(db)

        const resend = new Resend(c.env.RESEND_API_KEY);

        const orderId = await db.query.payments.findFirst({
            where: (payment, { eq }) => eq(payment.paymentIntentId, stripeIntent.id)
        })

        if(!orderId?.orderId){
          throw new DataIntegrityError("MissingPaymentIntent", `No payment found for paymentIntentId ${stripeIntent.id}`, 500)
        }

        const enrichedOrder = await orderService.getOrder(orderId?.orderId)

        const htmlEmail = await orderConfirmationHtml(enrichedOrder)
        const {error} = await resend.emails.send({
          from: "Staffli <hej@staffli.se>",
          to: [enrichedOrder.shippingAddress.email, "dieu.donny.ho@gmail.com", "axel.norell@gmail.com"],
          subject: "Staffli - Orderbekräftelse för din beställning",
          html: htmlEmail
        })

        if(error){
          console.error(error)
        }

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
