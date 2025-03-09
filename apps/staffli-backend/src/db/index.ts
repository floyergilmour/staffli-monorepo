import { drizzle } from "drizzle-orm/neon-serverless"
import ws from "ws"
import * as ordersSchema from "./schema/orders"
import * as orderLinesSchema from "./schema/order_lines"
import * as imagesSchema from "./schema/images"
import * as shippingAddressSchema from "./schema/shipping_address"
import * as paymentSchema from "./schema/payment"

const schema = {
  ...ordersSchema,
  ...ordersSchema,
  ...orderLinesSchema,
  ...imagesSchema,
  ...shippingAddressSchema,
  ...paymentSchema
}

export const database = (databaseUrl: string) =>
  drizzle({
    connection: databaseUrl,
    schema,
    // This converts column names to snake_case when you don't specify column names in your table definitions
    casing: "snake_case",
    ws: ws
  })

export type DatabaseClient = ReturnType<typeof database>
