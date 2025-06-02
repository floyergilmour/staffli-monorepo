import { Order } from "../db/schema/orders"
import { order_lines, OrderLine } from "../db/schema/order_lines"
import { DatabaseClient } from "../db"
import { images } from "../db/schema/images"
import { eq } from "drizzle-orm"
import { selectImagesSchema } from "../db/schema/images"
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
            preference: true,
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
        const {images, preference, ...orderLines} = lines
        return {
          orderLines: {
            ...orderLines
          },
          preference: preference,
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
): Promise<EnrichedOrder> {
  const result = await this.db.query.orders.findFirst({
    with: {
      shippingAddress: true,
      orderLines: {
        with: {
          preference: true,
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
    const {images, preference, ...orderLines} = lines
    return {
      orderLines: {
        ...orderLines
      },
      preference: preference,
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

  /**
   * Updates the prompt text for each image associated with a given order line.
   *
   * This method retrieves all images linked to the specified order line ID and updates
   * each image's prompt field with the corresponding value from the provided `prompts` array.
   * It expects the number of prompts to exactly match the number of images; otherwise,
   * it throws an error to prevent mismatches. 
   * It also assumes that the first two of the prompts array are reserved for the back and front cover images, respectively.
   *
   * @param orderLineId - The ID of the order line for which image prompts should be updated.
   * @param prompts - An array of prompt strings to assign to the corresponding images.
   * @throws If no prompts are provided or if the number of prompts doesn't match the number of images.
   */
  async updateImagePromptsForOrderLine(
    orderLineId: OrderLine["id"],
    prompts: string[]
  ): Promise<void> {
    if (!prompts || prompts.length === 0) {
      throw new Error("No prompts provided for updating images");
    }

    const imageRows = await this.db.query.images.findMany({
      where: (img, { eq }) => eq(img.orderLineId, orderLineId)
    });

    if (imageRows.length !== prompts.length) {
      throw new Error(`Number of prompts (${prompts.length}) does not match number of images (${imageRows.length})`);
    }

    const sortedImageRows = imageRows.sort((a, b) => a.imageIndex - b.imageIndex);

    // Update each image with the corresponding prompt
    await Promise.all(
      sortedImageRows.map((image, index) =>
        this.db.update(images)
          .set({ prompt: prompts[index] })
          .where(eq(images.id, image.id))
      )
    );

    console.log(`Updated prompts for order line ${orderLineId} with ${prompts.length} prompts.`);
  }
}
