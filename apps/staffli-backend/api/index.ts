import { Hono } from "hono"
import { handle } from "hono/vercel"
import { cors } from 'hono/cors'
import generatePreviewRoute from './routes/generate-preview-route'

export const config = {
  runtime: "edge"
}

const MAIN_DOMAIN = "staffli.se"
const frontendLocalhosts = ["http://localhost:5173", "http://localhost:4173"]
const isProduction = process.env.IS_PRODUCTION === "true"

const isEligibleDomain = (origin: string) => {
  if (isProduction) {
    return origin === `https://${MAIN_DOMAIN}` ||
      origin.endsWith(`.${MAIN_DOMAIN}`)
  }
  return frontendLocalhosts.includes(origin)
}

const app = new Hono().basePath("/api")

app.use('/*', cors({
  origin: (origin, c) => {
    return isEligibleDomain(origin)
      ? origin
      : null
  },
  credentials: true,
  exposeHeaders: ['Content-Length', 'X-Requested-With'],
  maxAge: 86400,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Accept']
}))

app.get("/hello", (c) => {
  return c.json({
    message: `Hello Hono! ${new Date()}`,
    "isProd": isProduction
  })
})

app.route('/generate-preview', generatePreviewRoute)


export default handle(app)
