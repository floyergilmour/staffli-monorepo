import { z } from "zod"

const ImageGenerationResponseSchema = z.object({
  base64: z.string(),
  prompt: z.string()
})

export type ImageGenerationResponse = z.infer<
  typeof ImageGenerationResponseSchema
>
