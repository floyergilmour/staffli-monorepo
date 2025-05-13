import { z } from "zod"
import { selectOrderLinesSchema } from "../db/schema/order_lines"
import { selectImagesSchema } from "../db/schema/images"
import { selectShippingAddressSchema } from "../db/schema/shipping_address"
import { selectPaymentSchema } from "../db/schema/payment"
import { selectPreferencesSchema } from "../db/schema/preferences"
import { enrichedOrderSchema } from "./enriched-order"

export const enrichedUnfulfilledOrderSchema = enrichedOrderSchema.extend({
  lines: z.array(
    z.object({
      orderLines: selectOrderLinesSchema,
      preference: z.nullable(selectPreferencesSchema),
      images: z.array(selectImagesSchema)
    })
  ),
  shippingAddress: z.nullable(selectShippingAddressSchema),
  payment: z.nullable(selectPaymentSchema)
})

export type EnrichedUnfulfilledOrder = z.infer<typeof enrichedUnfulfilledOrderSchema>
