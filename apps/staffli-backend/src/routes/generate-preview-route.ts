import { configure } from "@trigger.dev/sdk/v3"
import { Hono } from "hono"
import { z } from "zod"
import { zValidator } from "@hono/zod-validator"
import dayjs from "dayjs"

import { ENV_VARS } from "../env"
import { generateImage, ImageGenerationResponse } from "../services/openai-service"
import { insertPreferencePropertiesSchema } from "../db/schema/preferences"
import { insertPreviewSchema } from "../db/schema/previews"
import { OpenAIError } from "../errors/OpenAiError"
import { saveImageToBucketTask } from "../trigger/save-image-to-bucket-task"
import generatePromptFromPreferences from "@staffli/commons/utils/prompt-generator"

const app = new Hono().post(
  "/",
  zValidator("json", z.object({userId: insertPreviewSchema.shape.userId, preference: insertPreferencePropertiesSchema})),
  async (c) => {
    try {
      const envVars = ENV_VARS(c.env)
      const input = c.req.valid("json")
      const preferences = input.preference
      const userId = input.userId
      configure({
        accessToken: envVars.TRIGGER_SECRET_KEY
      })
      const prompt = generatePromptFromPreferences(preferences)

      const NOW = dayjs()
      const day = NOW.format("YYYY-MM-DD")
      const hour = NOW.format("HH")
      let imageGenerationResponses: ImageGenerationResponse[] = []
      for (const arrayNumber of [1,2]) {
        const imageGenerationResponse = await generateImage(envVars, prompt)
        imageGenerationResponses.push(imageGenerationResponse)
        const requestId = c.get('requestId')
        const image_name = `previews/day/${day}/hour/${hour}/userId/${userId}/previewId/${requestId}/image_${arrayNumber}.png`

        await saveImageToBucketTask.trigger({
          env: envVars,
          requestId: requestId,
          prompt: prompt,
          userId: userId as string,
          preferences: preferences,
          url: imageGenerationResponse.base64,
          image_name: image_name
        })
      }

      return c.json(imageGenerationResponses, 201)
    } catch (error) {
      if (error instanceof OpenAIError || error instanceof Error) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          400
        )
      }

      return c.json(
        {
          name: "Could not generate preview",
          message: "GeneratePreviewError"
        },
        500
      )
    }
  }
)

export default app
