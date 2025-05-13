import { logger, task } from "@trigger.dev/sdk/v3"

import { z } from "zod"
import {
  CloudPrinterOrder,
  ItemType,
  ShippingLevel
} from "@staffli/commons/schemas/cloud-printer"
import { getMD5 } from "../utils/cryptoUtils"
import { database } from "../db"
import { Environment } from "../env"
import { Order } from "../db/schema/orders"
import { TriggerError } from "../errors/TriggerError"
import { DataIntegrityError } from "../errors/DataIntegrityError"
import { OrdersService } from "../services/ordersService"

export const createPrintOrderTask = task({
  id: "create-print-order",
  retry: {
    maxAttempts: 15,
    factor: 2,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (payload: { env: Environment; orderId: Order["id"] }) => {
    const orderId = payload.orderId
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const orderService = new OrdersService(db)

    const { order, lines, shippingAddress, payment } = await orderService.getOrder(
      orderId
    )

    const orderLines = lines.map(line => line.orderLines)

    if (payment?.paymentStatus != "succeeded") {
      throw new TriggerError(
        "PaymentNotSucceeded",
        `Order with id ${orderId} has payment status ${payment?.paymentStatus}. Aborting print order creation.`,
        400
      )
    }

    if (!shippingAddress) {
      throw new DataIntegrityError(
        "NoShippingAddress",
        `Order with id ${orderId} has a falsey shipping address: ${shippingAddress}. Aborting print order creation.`,
        400
      )
    }

    console.log("Creating print order...")

    // Create print order object and fill in main details
    const printOrder: CloudPrinterOrder = {
      apikey: env.CLOUDPRINTER_API_KEY!,
      reference: `${orderId}`,
      email: env.CLOUDPRINTER_ORDER_TRACKING_EMAIL!,
      price: (order.totalAmount / 100).toString(),
      currency: orderLines[0].currency,
      // hc: "49019900"
      addresses: [
        {
          type: "delivery",
          firstname: shippingAddress.first_name,
          lastname: shippingAddress.last_name,
          street1: shippingAddress.street,
          zip: shippingAddress.zip,
          city: shippingAddress.city,
          country: shippingAddress.country,
          email: shippingAddress.email,
          phone: shippingAddress.phone
        }
      ],
      items: []
    }

    // For each orderline create an item in the print order
    for (const orderLine of orderLines) {
      console.log(`Adding order item for ordline with id ${orderLine.id}`)
      const coverPdfUrl = orderLine.coverPdfUrl
      const blockPdfUrl = orderLine.blockPdfUrl

      if(orderLine.numberOfImages != 24) {
        throw new DataIntegrityError(
          "IncorrectNumberOfImagesError",
          `Number of images that we expect is hard coded to 24 for this product. Please respect it. Current value of orderLine.numberOfImages is set to ${orderLine.numberOfImages}`,
          500
        )
      }

      if (!coverPdfUrl) {
        throw new DataIntegrityError(
          "NoCoverPdf",
          `Order ${orderId} with orderline with id ${orderLine.id} does not have a cover PDF URL.`,
          400
        )
      }

      if (!blockPdfUrl) {
        throw new DataIntegrityError(
          "NoBlockPdf",
          `Order ${orderId} with orderline with id ${orderLine.id} does not have a page block PDF URL.`,
          400
        )
      }

      // Download the PDFs from the URLs
      const coverPdfBuffer = await fetch(coverPdfUrl).then((res) =>
        res.arrayBuffer()
      )
      const blockPdfBuffer = await fetch(blockPdfUrl).then((res) =>
        res.arrayBuffer()
      )

      // Calculate md5 sums for the PDFs
      const coverPdfMd5 = await getMD5(Buffer.from(coverPdfBuffer))
      const blockPdfMd5 = await getMD5(Buffer.from(blockPdfBuffer))

      const item = {
        reference: `${orderId}-${orderLine.id}`,
        product: "textbook_pb_s200_s_bw",
        shipping_level: ShippingLevel.Ground,
        title: "Custom Coloring Book",
        count: "1",
        files: [
          {
            type: ItemType.Cover,
            url: z.string().url().parse(coverPdfUrl),
            md5sum: coverPdfMd5
          },
          {
            type: ItemType.Book,
            url: z.string().url().parse(blockPdfUrl),
            md5sum: blockPdfMd5
          }
        ],
        options: [
          {
            type: "total_pages",
            count: String(orderLine.numberOfImages)
          },
          {
            type: "pageblock_100off",
            count: String(orderLine.numberOfImages)
          },
          {
            type: "cover_finish_matte",
            count: "1"
          },
          {
            type: "cover_250ecb",
            count: "1"
          }
        ]
      }

      printOrder.items.push(item)
    }

    console.log("Posting request to CloudPrinter...")
    // Post the CloudPrinterOrder object to CloudPrinter API
    const response = await fetch(
      "https://api.cloudprinter.com/cloudcore/1.0/orders/add",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(printOrder)
      }
    )

    if (!response.ok) {
      logger.log(`Failed to create print order: request`, printOrder)
      throw new TriggerError(
        "PrintOrderCreationFailed",
        `Failed to create print order: ${response.statusText}`,
        400
      )
    }

    logger.log(`Created print order, response: ${response}`)

    // Return the response from CloudPrinter
    return await response.json()
  }
})
