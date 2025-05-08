import { z } from "zod"
import { insertPreferencePropertiesSchema } from "@staffli/staffli-backend/src/db/schema/preferences.js"

export const CartItemSchema = z.object({
  price: z.number(),
  currency: z.string(),
  quantity: z.number().min(1),
  preferences: insertPreferencePropertiesSchema,
  product_name: z.string(),
  product_id: z.string()
})

export type CartItem = z.infer<typeof CartItemSchema>
