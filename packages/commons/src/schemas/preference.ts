import { z } from "zod"

export const PreferencesSchema = z.object({
  theme: z.string(),
  characters: z.string(),
  style: z.string(),
  number_of_images: z.number(),
  number_of_books: z.number()
})

export type Preferences = z.infer<typeof PreferencesSchema>
