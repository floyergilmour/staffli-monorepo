import { task } from "@trigger.dev/sdk/v3"
import { eq } from "drizzle-orm"

import { order_lines } from "../db/schema/order_lines"
import { database } from "../db"
import { generateCoverPDF, generatePageblockPDF } from "../utils/pdfUtils"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { Environment } from "../env"
import { Order } from "../db/schema/orders"
import { DataIntegrityError } from "../errors/DataIntegrityError"
import { createPrintOrderTask } from "./create-print-order-task"

/**
 * Generate one PDF for all images in an order line by iterating over all order lines for an orderId.
 * The PDF is saved to the bucket and the URL is saved to the order line table.
 * @param payload - The order id to generate PDFs for
 */
export const generatePdfTask = task({
  id: "generate-pdfs",
  onSuccess: async (payload, output) => {
    const env = payload.env
    const orderId = output.orderId
    const NOW = Date.now()
    const TWENTY_SECONDS = 20 * 1000

    if (true){
      console.log("Auto print order is disabled. Skipping create print order task after generate-pdfs-task.")
      return
    }

    await createPrintOrderTask.trigger(
      {
        env: env,
        orderId: orderId
      },
      {
        ttl: "5min",
        queue: {
          name: "create-print-order",
          concurrencyLimit: 1
        },
        delay: new Date(NOW + TWENTY_SECONDS)
      }
    )
  },
  retry: {
    maxAttempts: 3,
    factor: 1.8,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (payload: { env: Environment; orderId: Order["id"] }) => {
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const orderId = payload.orderId
    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)
    const result = await db.query.order_lines.findMany({
      with: {
        images: {
          where: (im, { eq }) => eq(im.type, "internal")
        }
      },
      where: (ol, { eq }) => eq(ol.orderId, payload.orderId)
    })
    console.log(`Generating PDFs for orderId ${payload.orderId}...`)
    console.log("Fetched images...")

    for (const orderLine of result) {
      const orderLineId = orderLine.id
      const generatedImages = orderLine.images
      console.log(`Generating PDFs for orderLineId ${orderLineId} for order with orderId ${payload.orderId}`)

      if (orderLine.numberOfImages !== generatedImages.length && env.IS_PRODUCTION) {
        throw new DataIntegrityError(
          "IncorrectNumberOfImages",
          `Not all images are generated. ${orderLine.numberOfImages} out of ${generatedImages.length} for orderLineId ${orderLine.id} and orderId ${orderLine.orderId}`,
          422
        )
      }

      if (generatedImages.some(img => !img.storageUrl)) {
        console.log(`No storageUrl found for one or more images for order ${orderLineId}, skipping PDF generation.`)
        
        throw new DataIntegrityError(
          "MissingStorageUrl",
          `Not all images have storageUrls. orderLineId ${orderLine.id} and orderId ${orderLine.orderId}`,
          422
        )
      }

      console.log("Generating page block PDF...")
      const pageBlockPdf = await generatePageblockPDF(
        `${bucketService.bucketBasePath}/templates/textbook_s200_s_bw_book.pdf`,
        generatedImages.map((image) => image.storageUrl!),
        env.IS_PRODUCTION
      )

      const orderDir = `orderId/${payload.orderId}/orderLineId/${orderLineId}`
      const pageBlockPdfPath = `${orderDir}/pdf/content.pdf`
      console.log(`Saving page block PDF to bucket path ${pageBlockPdfPath}`)
      const blockPdfUrl = await bucketService.saveToBucket(
        pageBlockPdf,
        pageBlockPdfPath,
        "application/pdf"
      )

      console.log("Saving page block PDF URL to DB...")
      await db
        .update(order_lines)
        .set({
          blockPdfUrl: blockPdfUrl
        })
        .where(eq(order_lines.id, orderLineId))
      
      console.log("Generating cover PDF...")
      const coverPdf = await generateCoverPDF(
        `${bucketService.bucketBasePath}/orderId/${payload.orderId}/orderLineId/${orderLineId}/images/image_-1.png`,
        `${bucketService.bucketBasePath}/orderId/${payload.orderId}/orderLineId/${orderLineId}/images/image_-2.png`,
        orderLine.recipientName!
      )

      const coverPdfPath = `orderId/${payload.orderId}/orderLineId/${orderLineId}/pdf/cover.pdf`
      console.log(`Saving cover PDF to bucket path ${coverPdfPath}`)
      const pdf_cover_url = await bucketService.saveToBucket(
        coverPdf,
        coverPdfPath,
        "application/pdf"
      )

      console.log("Saving cover PDF URL to DB...")
      await db
        .update(order_lines)
        .set({
          coverPdfUrl: pdf_cover_url
        })
        .where(eq(order_lines.orderId, payload.orderId))
    }

    return {
      orderId: orderId
    }

  }
})
