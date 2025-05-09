import { task } from "@trigger.dev/sdk/v3"
import { Environment } from "../env"
import { database } from "../db"
import { OrdersService } from "../services/ordersService"
import orderConfirmationHtml from "@staffli/transactional/email-templates"
import { Resend } from "resend"
import { Order } from "../db/schema/orders"

export const orderConfirmationEmailTask = task({
  id: "order-confirmation-email",
  run: async (payload: { orderId: Order["id"]; env: Environment }) => {
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const orderId = payload.orderId
    const orderService = new OrdersService(db)
    const resend = new Resend(env.RESEND_API_KEY)

    const enrichedOrder = await orderService.getOrder(orderId)

    const receipientemail = enrichedOrder?.shippingAddress?.email

    if(!receipientemail) throw new Error("Email not found")

    const htmlEmail = await orderConfirmationHtml(enrichedOrder)
    const { data, error } = await resend.emails.send({
      from: "Staffli <hej@staffli.se>",
      to: [receipientemail],
      bcc: ["Donny <dieu.donny.ho@gmail.com>", "Axel <axel.norell@gmail.com>"],
      subject: `Staffli - Orderbekräftelse för din beställning (${enrichedOrder.order.id}) ${new Date().toISOString()}`,
      html: htmlEmail
    })

    if (error) {
      throw new Error(`Error sending email: ${error.message}`)
    }

    return {
      orderId: data?.id
    }
  }
})
