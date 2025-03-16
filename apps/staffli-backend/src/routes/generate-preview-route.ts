import { zValidator } from "@hono/zod-validator"
import { PreferencesSchema } from "@staffli/commons/schemas/preference"
import { Hono } from "hono"
import { imageService } from "../services/image-service"
import { ENV_VARS } from "../env"
import { OpenAIError } from "../errors/OpenAiError"
import generatePromptFromPreferences from "@staffli/commons/utils/prompt-generator"

const app = new Hono().post(
  "/",
  zValidator("json", PreferencesSchema),
  async (c) => {
    try {
      const envVars = ENV_VARS(c.env)
      const preferences = c.req.valid("json")

      const prompt = generatePromptFromPreferences(preferences)
      const result = await imageService(envVars, preferences, prompt)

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
