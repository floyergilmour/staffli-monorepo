import { z } from "zod"

export const PreferencesSchema = z.object({
  recipientName: z.string().min(3).max(10),
  theme: z.string().min(2),
  characters: z.string().min(1),
  style: z.string().min(1),
  number_of_images: z.number().min(24),
})

export type Preferences = z.infer<typeof PreferencesSchema>
