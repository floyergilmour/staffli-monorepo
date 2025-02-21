import { zValidator } from "@hono/zod-validator"
import { PreferencesSchema } from "@/staffli/commons/schemas/preference"
import { Hono } from "hono"
import { imageService } from "../services/image-service"

const app = new Hono()

const rote = app.post("/", zValidator("json", PreferencesSchema), async (c) => {
  const preferences = c.req.valid("json")

  const prompt = `Create a coloring book page featuring ${preferences.characters} in a ${preferences.theme} setting. Make it ${preferences.style} and suitable for children.`
  const result = await imageService(preferences, prompt)

  return c.json(result, 201)
})
export type GeneratePreviewRoute = typeof rote

export default app
