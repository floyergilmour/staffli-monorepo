import { logger, task } from "@trigger.dev/sdk/v3"

import { z } from "zod"
import { getOrder } from "../services/ordersService"
import {
  CloudPrinterOrder,
  ItemType,
  ShippingLevel
} from "@staffli/commons/schemas/cloud-printer"
import { getMD5 } from "../utils/cryptoUtils"
import { database } from "../db"
import { Environment } from "../env"
import { Order } from "../db/schema/orders"

export const createPrintOrderTask = task({
  id: "create-print-order",
  run: async (payload: { env: Environment; orderId: Order["id"] }) => {
    const orderId = payload.orderId
    const env = payload.env
    const db = database(env.DATABASE_URL)

    const { order, orderLines, shippingAddress, payment } = await getOrder(
      db,
      orderId
    )

    if (payment.paymentStatus != "succeeded") {
      throw new Error(
        `Order with id ${orderId} has payment status ${payment.paymentStatus}. Aborting print order creation.`
      )
    }

    if (!shippingAddress) {
      throw new Error(
        `Order with id ${orderId} has a falsey shipping address: ${shippingAddress}. Aborting print order creation.`
      )
    }

    console.log("Creating print order...")

    // Create print order object and fill in main details
    const printOrder: CloudPrinterOrder = {
      apikey: process.env.CLOUDPRINTER_API_KEY!,
      reference: `${orderId}`,
      email: process.env.CLOUDPRINTER_ORDER_TRACKING_EMAIL!,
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

      // t=Date.now() is added to the URL to prevent caching and get the latest version of the PDF
      const coverPdfUrl = `${orderLine.coverPdfUrl}/?t=${Date.now()}`
      const blockPdfUrl = `${orderLine.blockPdfUrl}/?t=${Date.now()}`

      if (!coverPdfUrl) {
        throw new Error(
          `Order ${orderId} with orderline with id ${orderLine.id} does not have a cover PDF URL.`
        )
      }

      if (!blockPdfUrl) {
        throw new Error(
          `Order ${orderId} with orderline with id ${orderLine.id} does not have a page block PDF URL.`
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
            count: orderLine.numberOfImages.toString()
          },
          {
            type: "pageblock_100off",
            count: orderLine.numberOfImages.toString()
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
      throw new Error(`Failed to create print order: ${response.status} ${response.statusText}`)
    }

    logger.log(`Created print order, response: ${response.toString()}`)

    // Return the response from CloudPrinter
    return await response.json()
  }
})
