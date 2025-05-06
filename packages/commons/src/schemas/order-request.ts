import { z } from "zod"
import { CartItemSchema } from "@staffli/commons/schemas/cart-item"
import { insertShippingAddressSchema } from "@staffli/staffli-backend/src/db/schema/shipping_address.js"


export const OrderRequestSchema = z.object( {
  userId: z.string(),
  items: z.array(CartItemSchema).min(1, "Must have at least 1 item in basket"),
  totalQuantity: z.number().min(1, "Total quantity must be must be at least 1"),
  totalGrossAmount: z.number().min(0, "Gross amount must be a positive number"),
  totalNetAmount: z.number().min(0, "Net amount must be a positive number"),
  totalDiscountAmount: z.number().min(0, "Discount must be 0 or more"),
  shippingAddress: insertShippingAddressSchema
})
export type OrderRequest = z.infer<typeof OrderRequestSchema>


