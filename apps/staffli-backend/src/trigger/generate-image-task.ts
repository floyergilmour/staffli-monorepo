import { logger, task } from "@trigger.dev/sdk/v3"
import { generateImage } from "../services/openai-service"
import { images } from "../db/schema/images"
import { database } from "../db"
import { Environment } from "../env"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { and, eq } from "drizzle-orm"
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
      index: number
      orderLineId: string
    }
  ) => {
    const env = payload.env
    const db = database(env.DATABASE_URL)
    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)

    logger.log("Starting image generation v2 with preferences", payload)
    
    const imageRow = await db.query.images.findFirst({
          where: and(
        eq(images.orderLineId, payload.orderLineId),
        eq(images.imageIndex, payload.index)
      )
    })

    if (!imageRow) {
      throw new DataIntegrityError(
        "ImageNotFoundError",
        `Could not find image with orderLineId ${payload.orderLineId} and imageIndex ${payload.index}`,
        422,
      )
    }

    if (imageRow.storageUrl && imageRow.reviewStatus !== "rejected") {
      logger.log("Image already generated and not rejected, skipping")
      return
    }
    const prompt = imageRow.prompt

    const imageQuality = env.IS_PRODUCTION ? "high" : "low"
    const imageGenerationResult = await generateImage(env, prompt, imageQuality)

    const imagePath = `orderId/${imageRow.orderId}/orderLineId/${payload.orderLineId}/images/image_${payload.index}.png`
    const bucketPath = await bucketService.saveToBucket(
      imageGenerationResult.base64,
      imagePath,
      "image/png"
    )

    await db
      .update(images)
      .set({
        storageUrl: bucketPath,
      })
      .where(
        and(
          eq(images.orderLineId, payload.orderLineId),
          eq(images.imageIndex, payload.index)
        )
      );
  
  }
})
