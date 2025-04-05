import { render } from "@react-email/render"
import OrderConfirmation, { OrderConfirmationProps } from "./emails/order-confirmation"

export default function orderConfirmationHtml(props: OrderConfirmationProps): Promise<string> {
  return render(<OrderConfirmation {...props} />)
}
