import { Hono } from "hono"
import { cors } from "hono/cors"
import { onError } from "stoker/middlewares"
import { requestId } from 'hono/request-id'

import { ENV_VARS, Environment } from "./env"
import generatePreviewRoute from "./routes/generate-preview-route"
import previews from "./routes/previews"
import orders from "./routes/orders"
import status from "./routes/status"
import stripeWebhook from "./routes/stripe-webhook"
import payments from "./routes/payments"
import contact_emails from "./routes/contact-emails"

const MAIN_DOMAIN = "staffli.se"
const isProduction = (env: Environment) => {
  return env.IS_PRODUCTION
}

const isEligibleDomain = (env: Environment, origin: string) => {
  if (isProduction(env)) {
    return (
      origin === `https://${MAIN_DOMAIN}` || origin.endsWith(`.${MAIN_DOMAIN}`)
    )
  }
  return origin.startsWith("http://localhost:")
}
const app = new Hono()
  .use('*', requestId())
  .use(async (c, next) => {
    ENV_VARS(c.env)
    await next()
  })
  .use(
    "/*",
    cors({
      origin: (origin, c) => {
        return isEligibleDomain(ENV_VARS(c.env), origin) ? origin : null
      },
      credentials: true,
      exposeHeaders: ["Content-Length", "X-Requested-With", "Content-Type"],
      maxAge: 86400,
      allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization", "Accept"]
    })
  )
  .route("/generate_preview", generatePreviewRoute)
  .route("/previews", previews)
  .route("/orders", orders)
  .route("/status", status)
  .route("/webhooks/stripe", stripeWebhook)
  .route("/payments", payments)
  // .get("/email", async (c) => {
  //   const env = ENV_VARS(c.env)
  //   const db = database(env.DATABASE_URL)
  //   const orderService = new OrdersService(db)
  //
  //   const resend = new Resend(env.RESEND_API_KEY);
  //
  //   const enrichedOrder = await orderService.getOrder("99df4e40-71e8-490e-a830-d4a9e449feaf")
  //
  //   const  images = enrichedOrder
  //     .lines
  //     .map(x =>
  //       x.images.map(i => selectImagesSchema.safeParse(i)
  //       ))
  //   const htmlEmail = await orderConfirmationHtml(enrichedOrder)
  //   const {error} = await resend.emails.send({
  //     from: "Staffli <hej@staffli.se>",
  //     to: [enrichedOrder.shippingAddress.email, "dieu.donny.ho@gmail.com"],
  //     subject: `Staffli - Orderbekräftelse för din beställning (${enrichedOrder.order.id}) ${new Date().toISOString()}`,
  //     html: htmlEmail
  //     // text: `${JSON.stringify(enrichedOrder.order)}`
  //   })
  //
  //   if(error){
  //     console.error(error)
  //   }
  //   return c.json(images)
  // })
  .route("/contact_emails", contact_emails)
  .onError(onError)

export default app
