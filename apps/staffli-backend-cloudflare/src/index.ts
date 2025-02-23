import { Hono } from 'hono'
import { PreferencesSchema } from "@commons/schemas/preference"
import { prettyCurrency } from "@commons/utils/currency"
import generatePreviewRoute from './routes/generate-preview-route'
import { ENV_VARS, Environment } from "./env"
import { cors } from 'hono/cors'

const MAIN_DOMAIN = "staffli.se"
const isProduction = (env: Environment) => { return env.IS_PRODUCTION}

const isEligibleDomain = (env: Environment, origin: string) => {
  if (isProduction(env)) {
    return origin === `https://${MAIN_DOMAIN}` ||
      origin.endsWith(`.${MAIN_DOMAIN}`)
  }
  return origin.startsWith("http://localhost:")
}
const app = new Hono()

app.use('/*', cors({
  origin: (origin, c) => {
    return isEligibleDomain(ENV_VARS(c.env), origin)
      ? origin
      : null
  },
  credentials: true,
  exposeHeaders: ['Content-Length', 'X-Requested-With', "Content-Type"],
  maxAge: 86400,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Accept']
}))

app.get('/', (c) => {

  const pref = PreferencesSchema.parse(
    {
      theme: "Rymden",
      characters: "Enhörningar",
      style: "simple and fun",
      number_of_images: 24
    }
  )

  const currency = prettyCurrency(29900, "SEK")

  return c.json({ data: pref, currency: currency }, 201)
})

app.route('/generate-preview', generatePreviewRoute)

export default app
