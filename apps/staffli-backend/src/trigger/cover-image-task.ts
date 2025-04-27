import { logger, task } from "@trigger.dev/sdk/v3"

import {
  insertPreferencePropertiesSchema,
  PreferenceProperties
} from "../db/schema/preferences"
import { images } from "../db/schema/images"
import { generateImage } from "../services/openai-service"
import { Environment } from "../env"
import { database } from "../db"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { Order } from "../db/schema/orders"
import { TriggerError } from "../errors/TriggerError"
import { DataIntegrityError } from "../errors/DataIntegrityError"

export const coverImageTask = task({
  id: "cover-image",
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
      preferences: PreferenceProperties
      orderId: Order["id"]
      orderLineId: string
    },
    { ctx }
  ) => {
    const preferences = insertPreferencePropertiesSchema.safeParse(payload.preferences)
    const orderId = payload.orderId
    const env = payload.env
    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)

    logger.log("Starting image generation v2 with preferences", payload)

    if (!orderId) {
      logger.error("Missing orderId")
      throw new Error("Missing orderId")
    }

    if (!preferences.success) {
      logger.error("Invalid preferences", { errors: preferences.error })
      logger.error(ctx.task.id)
      throw new TriggerError(
        preferences.error.name,
        preferences.error.message,
        422,
        preferences.error.stack
      )
    }

    let frontCoverUrl: string | null = null
    let backCoverUrl: string | null = null

    for (const side of ["front_cover", "back_cover"] as const) {
      const prompt = `Create the an image in bold and playful colors with the following characters ${preferences.data.characters}. They should be in a ${preferences.data.theme} setting. Make it ${preferences.data.style} and suitable for children. Don't be shy on the colors, make it really pop!`
      const result = await generateImage(env, prompt)

      const image_name = `orderId/${payload.orderId}/orderLineId/${payload.orderLineId}/covers/${side}.png`
      const bucketPath = await bucketService.saveToBucket(
        result.url,
        image_name,
        "image/png"
      )

      if (side === "front_cover") {
        frontCoverUrl = bucketPath
      } else if (side === "back_cover") {
        backCoverUrl = bucketPath
      } else {
        throw new DataIntegrityError(
          "InvalidImageType",
          `${side} is not a valid type, only front_cover, back_cover and internal are supported`,
          422
        )
      }

      await database(env.DATABASE_URL)
        .insert(images)
        .values({
          orderId: orderId,
          orderLineId: payload.orderLineId,
          originalUrl: result.url,
          storageUrl: bucketPath,
          prompt: prompt,
          type: side
        })
        .onConflictDoUpdate({
          target: [images.orderId, images.orderLineId, images.storageUrl], // Uses composite unique constraint
          set: {
            originalUrl: result.url,
            prompt: prompt,
            type: side
          }
        })
        .returning()
    }

    if (!frontCoverUrl || !backCoverUrl) {
      throw new TriggerError(
        "CoverImageGenerationFailed",
        "Failed to generate cover images",
        500
      )
    }
  }
})
