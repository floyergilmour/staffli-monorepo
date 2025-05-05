import { useMutation } from "@tanstack/react-query";

import { ContactFormSchema } from "@staffli/commons/schemas/contact-form";

export function useSendContactEmail() {
  return useMutation({
    mutationFn: async (formData: unknown) => {
      const parsed = ContactFormSchema.parse(formData);

      const response = await fetch("/contact_emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(parsed)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to send contact email");
      }

      // Only parse JSON if content exists
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    }
  });
}
