import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { imageService } from "../services/image-service"
import { ENV_VARS } from "../env"
import { OpenAIError } from "../errors/OpenAiError"
import generatePromptFromPreferences from "@staffli/commons/utils/prompt-generator"
import { insertPreviewSchema, NewPreview, previews } from "../db/schema/previews"
import { database } from "../db"
import { insertPreferencePropertiesSchema } from "../db/schema/preferences"
import { z } from "zod"

const app = new Hono().post(
  "/",
  zValidator("json", z.object({userId: insertPreviewSchema.shape.userId, preference: insertPreferencePropertiesSchema})),
  async (c) => {
    try {
      const envVars = ENV_VARS(c.env)
      const input = c.req.valid("json")
      const preferences = input.preference
      const userId = input.userId
      const db = database(envVars.DATABASE_URL)

      const prompt = generatePromptFromPreferences(preferences)
      const result = await imageService(envVars, prompt)

      const previewRecord: NewPreview = {
        userId: userId,
        prompt: prompt,
        title: preferences.title,
        theme: preferences.theme,
        characters: preferences.characters,
        style: preferences.style,
        number_of_images: preferences.number_of_images
      }

      await db
        .insert(previews)
        .values(previewRecord)
        .returning()

      return c.json(result, 201)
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
