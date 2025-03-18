import { logger, task } from "@trigger.dev/sdk/v3"
import { generateImage } from "../services/openai-service"
import { images } from "../db/schema/images"
import { database } from "../db"
import { Environment } from "../env"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { Order } from "../db/schema/orders"
import { TriggerError } from "../errors/TriggerError"
import { eq } from "drizzle-orm"
import { order_lines } from "../db/schema/order_lines"
import { DataIntegrityError } from "../errors/DataIntegrityError"

export const generateImageTask = task({
  id: "generate-images",
  retry: {
    maxAttempts: 3,
    factor: 1.8,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (
    payload: {
      env: Environment
      orderId: Order["id"]
      index: number
      orderLineId: string
    }
  ) => {
    const orderId = payload.orderId
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)

    logger.log("Starting image generation v2 with preferences", payload)

    if (!orderId) {
      logger.error("Missing orderId")
      throw new TriggerError(
        "MissingOrderId",
        `Could not process event due to missing orderId`,
        422
      )
    }
    const orderLine = await db.query.order_lines.findFirst({
      where: eq(order_lines.id, payload.orderLineId)
    })

    if(!orderLine) {
      throw new DataIntegrityError(
        "OrderLineNotFoundError",
        `Could not find order line with id ${payload.orderLineId}`,
        422,
      )
    }
    if(!orderLine.customerPrompt) {
      throw new DataIntegrityError(
        "CustomerPromptNotSetError",
        `Could not find a customer prompt for order line with id ${payload.orderLineId}`,
        422,
      )
    }

    const prompt = orderLine.customerPrompt

    const imageGenerationResult = await generateImage(env, prompt)

    const imagePath = `orderId/${payload.orderId}/orderLineId/${payload.orderLineId}/images/image_${payload.index}`
    const bucketPath = await bucketService.saveToBucket(
      imageGenerationResult.url,
      imagePath,
      "image/png"
    )

    await db
      .insert(images)
      .values({
        orderId: orderId,
        orderLineId: payload.orderLineId,
        originalUrl: imageGenerationResult.url,
        storageUrl: bucketPath,
        prompt: prompt,
        type: "internal"
      })
      .onConflictDoUpdate({
        target: [images.orderId, images.orderLineId, images.storageUrl], // Uses composite unique constraint
        set: {
          originalUrl: imageGenerationResult.url,
          prompt: prompt
        }
      })
      .returning()
  }
})
