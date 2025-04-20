import { Order } from "../db/schema/orders"
import { order_lines, OrderLine } from "../db/schema/order_lines"
import { ShippingAddress } from "../db/schema/shipping_address"
import { DatabaseClient } from "../db"
import { Payment } from "../db/schema/payment"
import { eq } from "drizzle-orm"
import { Image, selectImagesSchema } from "../db/schema/images"
import { EnrichedOrder } from "../external-schemas/enriched-order"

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
  async getOrders(
    limit: number = 20,
    page: number = 1,
  ): Promise<EnrichedOrder[]> {
    const offset = (page - 1) * limit

    const result = await this.db.query.orders.findMany({
      with: {
        shippingAddress: true,
        orderLines: {
          with: {
            images: true
          }
        },
        payment: true,
      },
      limit: limit,
      offset: offset,
      orderBy: (order, { desc }) => desc(order.updatedAt),
    })

    return result.map(res => {
      const {orderLines, shippingAddress, payment, ...rest} = res
      const order = { ...rest }

      const lines = orderLines.map( lines => {
        const {images, ...orderLines} = lines
        return {
          orderLines: {
            ...orderLines
          },
          images: images ? images.map(i => selectImagesSchema.parse(i)) : []
        }
      })

      return {
        order: order,
        lines: lines,
        shippingAddress: shippingAddress,
        payment: payment
      }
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
  lines: {
    orderLines: OrderLine,
    images: Image[],
  }[]
  shippingAddress: ShippingAddress
  payment: Payment
}> {
  const result = await this.db.query.orders.findFirst({
    with: {
      shippingAddress: true,
      orderLines: {
        with: {
          images: true
        }
      },
      payment: true,
    },
    where: (order, { eq }) => eq(order.id, orderId)
  })

  if (!result) {
    throw new Error(`Order ${orderId} not found`)
  }

  const shippingAddress = result?.shippingAddress
  const lines = result?.orderLines.map( lines => {
    const {images, ...orderLines} = lines
    return {
      orderLines: {
        ...orderLines
      },
      images: images ? images.map(i => selectImagesSchema.parse(i)) : []
    }
  })

  const payment = result?.payment

  if (!shippingAddress) {
    throw new Error(`Shipping address for order ${orderId} not found`)
  }

  if (!payment) {
    throw new Error(`Payment for order ${orderId} not found`)
  }

  if (!lines || lines.length === 0) {
    throw new Error(`Order lines for order ${orderId} not found`)
  }

  if (shippingAddress.orderId !== orderId) {
    throw new Error(
      `Shipping address for order ${orderId} does not match order ID`
    )
  }

  if (!lines.every((orderLine) => orderLine.orderLines.orderId === orderId)) {
    throw new Error(`Some order lines do not belong to orderId ${orderId}`)
  }

  return {
    order: result,
    lines: lines,
    shippingAddress: shippingAddress,
    payment: payment
  }
}
}
