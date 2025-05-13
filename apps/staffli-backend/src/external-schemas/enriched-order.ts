import { z } from "zod"
import { selectOrderSchema } from "../db/schema/orders"
import { selectOrderLinesSchema } from "../db/schema/order_lines"
import { selectImagesSchema } from "../db/schema/images"
import { selectShippingAddressSchema } from "../db/schema/shipping_address"
import { selectPaymentSchema } from "../db/schema/payment"
import { selectPreferencesSchema } from "../db/schema/preferences"

export const enrichedOrderSchema = z.object({
  order: selectOrderSchema,
  lines: z.array(
    z.object({
      orderLines: selectOrderLinesSchema,
      preference: selectPreferencesSchema,
      images: z.array(selectImagesSchema)
    })
  ),
  shippingAddress: z.nullable(selectShippingAddressSchema),
  payment: z.nullable(selectPaymentSchema)
})

export type EnrichedOrder = z.infer<typeof enrichedOrderSchema>
