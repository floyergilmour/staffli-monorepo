import { z } from "zod"

export const ContactFormSchema = z.object({
    phone: z.string().optional(),
    email: z.optional(z.string().email()),
    message: z.string().min(5)
  });

export type ContactForm = z.infer<typeof ContactFormSchema>
