import { z } from "zod"

export const PreferencesSchema = z.object({
  recipientName: z.string(),
  theme: z.string(),
  characters: z.string(),
  style: z.string(),
  number_of_images: z.number(),
})

export type Preferences = z.infer<typeof PreferencesSchema>
