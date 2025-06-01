import { logger, task } from "@trigger.dev/sdk/v3"
import { generateImage } from "../services/openai-service"
import { images } from "../db/schema/images"
import { database } from "../db"
import { Environment } from "../env"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { and, eq, isNull, or } from "drizzle-orm"
import { DataIntegrityError } from "../errors/DataIntegrityError"

/**
 * Task to generate an image for a given order line and store it in a GCP bucket.
 *
 * This task attempts to find an image row in the database based on the provided `orderLineId` and optional `index`
 * (which corresponds to the image's `imageIndex` in the database).
 * If an image is found and either has not been generated or was previously rejected, it generates a new image using
 * the specified prompt and environment settings. The generated image is then saved to a Google Cloud Storage bucket,
 * and the database is updated with the new storage URL and a review status of "pending".
 *
 * The task supports retry logic with configurable attempts and timeouts.
 *
 * @param payload - The payload for the task.
 * @param payload.env - The environment configuration, including database and GCP bucket credentials, as well as deployment-specific flags like IS_PRODUCTION.
 * @param payload.orderLineId - The ID of the order line for which to generate the image.
 * @param payload.index - (Optional) The index of the image to generate for the given order line.
 * @param payload.ignoreReviewStatus - (Optional) If true, bypasses the reviewStatus check, even if the image is not marked as rejected.
 *
 * @throws DataIntegrityError if no suitable image row is found in the database.
 *
 * @remarks
 * - If the image already exists and is not rejected, the task skips generation (unless `ignoreReviewStatus` is true).
 * - The generated image is saved as a PNG in a structured bucket path.
 * - The review status is set to "pending" after successful generation.
 */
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
      index?: number
      orderLineId: string
      ignoreReviewStatus?: boolean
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

    logger.log("Starting image generation with payload", payload)
    
    const imageRow = payload.index !== undefined
      ? await db.query.images.findFirst({
          where: and(
            eq(images.orderLineId, payload.orderLineId),
            eq(images.imageIndex, payload.index)
          )
        })
      : await db.query.images.findFirst({
          where: and(
            eq(images.orderLineId, payload.orderLineId),
            or(
              isNull(images.storageUrl),
              eq(images.reviewStatus, "rejected"),
              // Hack to ensure the ignoreReviewStatus can be used to skip the review status check
              eq(images.orderLineId, payload.ignoreReviewStatus ? payload.orderLineId : '')
            )
          )
        });

    if (!imageRow) {
      throw new DataIntegrityError(
        "ImageNotFoundError",
        `Could not find image with orderLineId ${payload.orderLineId} and imageIndex ${payload.index} and a suitable review status.`,
        422,
      )
    }

    if (imageRow.storageUrl && imageRow.reviewStatus !== "rejected" && !payload.ignoreReviewStatus) {
      logger.log("Image already generated and not rejected, skipping")
      return
    }

    logger.log(`Generating image for orderLineId ${payload.orderLineId} and imageIndex ${imageRow.imageIndex} with reviewStatus ${imageRow.reviewStatus}`)

    const prompt = imageRow.prompt

    const imageQuality = env.IS_PRODUCTION ? "medium" : "low"
    const imageGenerationResult = await generateImage(env, prompt, imageQuality)

    const imagePath = `orderId/${imageRow.orderId}/orderLineId/${payload.orderLineId}/images/image_${imageRow.imageIndex}.png`
    const bucketPath = await bucketService.saveToBucket(
      imageGenerationResult.base64,
      imagePath,
      "image/png"
    )

    await db
      .update(images)
      .set({
        storageUrl: bucketPath,
        reviewStatus: "pending",
      })
      .where(
        and(
          eq(images.orderLineId, payload.orderLineId),
          eq(images.imageIndex, imageRow.imageIndex)
        )
      );
  
      logger.log(`Image generated successfully and reviewStatus set to pending.`)
  }
})
