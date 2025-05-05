import { z } from "zod"

export const ContactFormSchema = z.object({
    phone: z.string().optional().or(z.literal("")),
    email: z.string().email().optional().or(z.literal("")),
    message: z.string()
  });

export type CartItem = z.infer<typeof ContactFormSchema>
