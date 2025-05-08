import { useMutation } from "@tanstack/react-query";

import { ContactForm } from "@staffli/commons/schemas/contact-form";
import { hcWithType } from "@staffli/staffli-backend/src/hono-client";
import { ApiError } from "src/errors/ApiError";
import { toast } from "sonner"

export function useSendContactEmail() {
  return useMutation({
    onSuccess: () => {
      toast.success(
        <div className="prose">
          <h3>Meddelande skickat</h3>
          <span>
              Tack för att du kontaktade oss! Vi återkommer till dig så snart som möjligt.
            </span>
        </div>
      )
    },
    onError: (error: Error) => {
      toast.error("Kunde inte skicka meddelandet. Försök igen senare.");
      console.error(error);
    },
    mutationFn: async (formData: ContactForm) => {
      const client = hcWithType(import.meta.env.VITE_BASE_API_URL)

      const response = await client.contact_emails.$post({
        json: formData
        },
        {
        headers: {
          "Content-Type": "application/json"
        },
      });


      if (!response.ok) {
        const data = await response.json()
        if (data.name && data.message) {
          throw new ApiError(data)
        }

        throw new Error("An error occurred: Could not post form")
      }
      // Only parse JSON if content exists
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    }
  });
}
