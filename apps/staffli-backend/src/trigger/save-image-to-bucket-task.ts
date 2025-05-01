import { task } from "@trigger.dev/sdk/v3"
import { Environment } from "../env"
import { BucketService } from "../services/bucketService"
import { GCPStorageClient } from "../clients/google-cloud-storage"
import { NewPreview, previews } from "../db/schema/previews"
import { PreferenceProperties } from "../db/schema/preferences"
import { database } from "../db"

export const saveImageToBucketTask = task({
  id: "save-image-to-bucket-task",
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
      requestId: string
      prompt: string
      userId: string
      preferences: PreferenceProperties
      url: string
      image_name: string
    },
    {ctx}
  ) => {
    const env = payload.env
    const db = database(env.DATABASE_URL)

    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    })
    const bucketService = new BucketService(bucketClient)
    const storageUrl = await bucketService.saveToBucket(
      payload.url,
      payload.image_name,
      "image/png"
    )

    const previewRecord: NewPreview = {
      id: ctx.attempt.id,
      userId: payload.userId,
      storageUrl: storageUrl,
      prompt: payload.prompt,
      title: payload.preferences.title,
      theme: payload.preferences.theme,
      characters: payload.preferences.characters,
      style: payload.preferences.style,
      number_of_images: payload.preferences.number_of_images
    }

    await db.insert(previews).values(previewRecord).returning()
  }
})
