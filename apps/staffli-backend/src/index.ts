import { Hono } from "hono"
import generatePreviewRoute from "./routes/generate-preview-route"
import orders from "./routes/orders"
import status from "./routes/status"
import stripeWebhook from "./routes/stripe-webhook"
import payments from "./routes/payments"
import { ENV_VARS, Environment } from "./env"
import { cors } from "hono/cors"
import { onError } from "stoker/middlewares"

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
  .route("/orders", orders)
  .route("/status", status)
  .route("/webhooks/stripe", stripeWebhook)
  .route("/payments", payments)
  .onError(onError)

export default app
