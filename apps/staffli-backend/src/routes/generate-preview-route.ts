import { configure } from "@trigger.dev/sdk/v3"
import { Hono } from "hono"
import { z } from "zod"
import { zValidator } from "@hono/zod-validator"
import dayjs from "dayjs"

import { ENV_VARS } from "../env"
import { generateImage, generateTextArray, generateText, ImageGenerationResponse } from "../services/openai-service"
import { insertPreferencePropertiesSchema } from "../db/schema/preferences"
import { insertPreviewSchema } from "../db/schema/previews"
import { OpenAIError } from "../errors/OpenAiError"
import { saveImageToBucketTask } from "../trigger/save-image-to-bucket-task"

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
      const translatedPreferences = await generateText(envVars, `Translate the following text to English: Miljö(er): ${preferences.theme} | Karaktär(er): ${preferences.characters}`)
      const translatedPrompt = `Generate two prompts for images fulfilling these preferences: ${translatedPreferences}. Aim for simplicity and variety. Keep the language simple and practical, avoid being abstract or poetic. This should be the last sentence of each prompt: "The style is ${preferences.style}, black and white line-art, with no shading, no gray tones, and no solid areas of color or black — only outlines."`
      const imagePrompts = await generateTextArray(envVars, translatedPrompt)

      const NOW = dayjs()
      const day = NOW.format("YYYY-MM-DD")
      const hour = NOW.format("HH")
      let imageGenerationResponses: ImageGenerationResponse[] = []

      for (const arrayNumber of [1,2]) {
        const imagePrompt = imagePrompts[arrayNumber-1]
        const imageGenerationResponse = await generateImage(envVars, imagePrompt)
        imageGenerationResponses.push(imageGenerationResponse)

        const requestId = c.get('requestId')
        const image_name = `previews/day/${day}/hour/${hour}/userId/${userId}/previewId/${requestId}/image_${arrayNumber}.png`

        await saveImageToBucketTask.trigger({
          env: envVars,
          requestId: requestId,
          prompt: imagePrompt,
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
