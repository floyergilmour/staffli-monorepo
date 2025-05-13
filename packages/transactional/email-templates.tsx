import { render } from "@react-email/render"
import OrderConfirmation from "./emails/order-confirmation"
//@ts-ignore
import * as React from "react"
import { EnrichedOrder } from "@staffli/staffli-backend/src/external-schemas/enriched-order"

export default function orderConfirmationHtml(props: EnrichedOrder): Promise<string> {
  return render(<OrderConfirmation {...props} />)
}
