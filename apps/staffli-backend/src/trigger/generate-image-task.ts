import { logger, task } from "@trigger.dev/sdk/v3"
import {
  Preferences,
  PreferencesSchema
} from "@staffli/commons/schemas/preference"
import { generateImage } from "../services/openai-service"
import { images } from "../db/schema/images"
import { database } from "../db"
import { Environment } from "../env"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { Order } from "../db/schema/orders"

function getCombinations(input: string): string[] {
  const elements = input.split(",").map((s) => s.trim())
  const result: string[] = []

  function combine(start: number, current: string[]): void {
    if (current.length > 0) {
      result.push(current.join(","))
    }

    for (let i = start; i < elements.length; i++) {
      combine(i + 1, [...current, elements[i]])
    }
  }

  combine(0, [])
  return result
}

export function getPromptFromPreferences(preferences: Preferences): string {
  return `Create a coloring book page featuring ${preferences.characters} in a ${preferences.theme} setting. Make it ${preferences.style} and suitable for children.`
}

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
      preferences: Preferences
      orderId: Order["id"]
      index: number
      orderLineId: string
    },
    { ctx }
  ) => {
    const preferences = PreferencesSchema.safeParse(payload.preferences)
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
      throw new Error("Missing orderId")
    }

    if (!preferences.success) {
      logger.error("Invalid preferences", { errors: preferences.error })
      logger.error(ctx.task.id)
      throw new Error("Invalid preferences")
    }

    const characterCombinations = getCombinations(preferences.data.characters)
    const combinationLength = characterCombinations.length

    const characterCombo =
      characterCombinations[payload.index % combinationLength]
    const prompt = `Create a coloring book page featuring ${characterCombo} in a ${preferences.data.theme} setting. Make it ${preferences.data.style} and suitable for children.`
    const finalPrompt = `Create a black and white line art suitable for a coloring book: ${prompt}. The image should have clear lines, be fairly simple, and be appropriate for children to color.`
    const imageGenerationResult = await generateImage(env, finalPrompt)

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
