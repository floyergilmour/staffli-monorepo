import { z } from "zod"

const ImageGenerationResponseSchema = z.object({
  url: z.string(),
  prompt: z.string()
})

export type ImageGenerationResponse = z.infer<
  typeof ImageGenerationResponseSchema
>
