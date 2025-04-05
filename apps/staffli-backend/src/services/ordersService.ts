import { Order } from "../db/schema/orders"
import { order_lines, OrderLine } from "../db/schema/order_lines"
import { ShippingAddress } from "../db/schema/shipping_address"
import { DatabaseClient } from "../db"
import { Payment } from "../db/schema/payment"
import { eq } from "drizzle-orm"
import { Image } from "../db/schema/images"

export class OrdersService {
  private db: DatabaseClient

  constructor(drizzleInstance: DatabaseClient) {
    this.db = drizzleInstance
    console.log("DbClient initialized.")
  }

  async getOrderLinesByOrderId (orderId: Order["id"]): Promise<OrderLine[]>{
    return await this.db.query.order_lines.findMany({
      where: eq(order_lines.orderId, orderId)
    })

  }
/**
 * Retrieves an order along with its order lines and shipping addresses from the database.
 *
 * @param db - The database client instance.
 * @param orderId - The ID of the order to retrieve.
 * @param includeImages - Whether to include images in the order.
 * @returns A promise that resolves to an object containing the order, its order lines, and shipping addresses.
 * @throws An error if the order, order lines, or shipping addresses are not found.
 */
async getOrder(
  orderId: Order["id"]
): Promise<{
  order: Order
  orderLines: OrderLine[],
  images: Image[],
  shippingAddress: ShippingAddress
  payment: Payment
}> {
  const result = await this.db.query.orders.findFirst({
    with: {
      shippingAddress: true,
      orderLines: true,
      payment: true,
      images: true
    },
    where: (order, { eq }) => eq(order.id, orderId)
  })

  if (!result) {
    throw new Error(`Order ${orderId} not found`)
  }

  const shippingAddress = result?.shippingAddress
  const orderLines = result?.orderLines
  const payment = result?.payment
  const images = result?.images

  if (!shippingAddress) {
    throw new Error(`Shipping address for order ${orderId} not found`)
  }

  if (!payment) {
    throw new Error(`Payment for order ${orderId} not found`)
  }

  if (!orderLines || orderLines.length === 0) {
    throw new Error(`Order lines for order ${orderId} not found`)
  }

  if (shippingAddress.orderId !== orderId) {
    throw new Error(
      `Shipping address for order ${orderId} does not match order ID`
    )
  }

  if (!orderLines.every((orderLine) => orderLine.orderId === orderId)) {
    throw new Error(`Some order lines do not belong to orderId ${orderId}`)
  }

  return {
    order: result,
    orderLines: orderLines,
    images: images ? images : [],
    shippingAddress: shippingAddress,
    payment: payment
  }
}
}
