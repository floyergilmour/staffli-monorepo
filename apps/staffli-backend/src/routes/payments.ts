import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { ENV_VARS, Environment } from "../env"
import { database } from "../db"
import { z } from "zod"
import { payments } from "../db/schema/payment"
import { eq } from "drizzle-orm"
import dayjs from "dayjs"

const PaymentsByOrderIdQueryParams = z.object({
  orderId: z.string()
})

const app = new Hono<{ Bindings: Environment }>().get(
  "/",
  zValidator("query", PaymentsByOrderIdQueryParams),
  async (c) => {
    try {
      const env = ENV_VARS(c.env)
      const db = database(env.DATABASE_URL)
      const { orderId } = c.req.valid("query")

      const [payment] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId))

      const res = {
        data: payment,
        meta: {
          timestamp: dayjs().toISOString()
        }
      }
      return c.json(res, 200)
    } catch (error) {
      if (error instanceof Error) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          400
        )
      }

      const errorResponse = {
        name: "Error",
        message: "Could not get payment"
      }
      return c.json(errorResponse, 401)
    }
  }
)

export default app
