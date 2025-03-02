import { z } from "zod"
import { PreferencesSchema } from "./preference"

export const CartItemSchema = z.object({
  price: z.number(),
  currency: z.string(),
  quantity: z.number(),
  preferences: PreferencesSchema,
  product_name: z.string(),
  product_id: z.string()
})

export type CartItem = z.infer<typeof CartItemSchema>
