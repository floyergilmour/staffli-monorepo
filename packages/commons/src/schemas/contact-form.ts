import { z } from "zod"

export const ContactFormSchema = z.object({
    phone: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    message: z.string()
  });

export type ContactForm = z.infer<typeof ContactFormSchema>
