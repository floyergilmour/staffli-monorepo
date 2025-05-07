import { ChevronRight } from "lucide-react";
import { useState, ChangeEvent, FormEvent } from "react";
import { toast } from "sonner"

import { Button } from "@staffli/ui/components/button";
import { useSendContactEmail } from "src/pages/contact/use-send-contact-email";

export interface FormData {
  phone: string;
  email: string;
  message: string;
}

export default function ContactForm(): JSX.Element {
  const [formData, setFormData] = useState<FormData>({
    phone: "",
    email: "",
    message: "",
  });
  const sendContactEmail = useSendContactEmail();

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    sendContactEmail.mutate(formData, {
      onSuccess: () => {
        toast.success(
          <div className="prose">
            <h3>Meddelande skickat</h3>
            <span>
              Tack för att du kontaktade oss! Vi återkommer till dig så snart som möjligt.
            </span>
          </div>
        );

        setFormData({
          phone: "",
          email: "",
          message: "",
        });
      },
      onError: (error: Error) => {
        toast.error("Kunde inte skicka meddelandet. Försök igen senare.");
        console.error(error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-4">
      <h2 className="text-4xl font-extrabold mb-4">Kontakta oss</h2>
      <p className="text-lg mb-6">
        Hör gärna av dig med frågor, förbättringsförslag, eller något helt annat.
        Om du lämnar ditt telefonnummer eller email så svarar vi så fort vi kan!
      </p>

      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <input
          type="tel"
          name="phone"
          placeholder="073-123 45 67"
          value={formData.phone}
          onChange={handleChange}
          className="flex-1 p-3 border rounded-lg text-base"
        />
        <input
          type="email"
          name="email"
          placeholder="exempel@email.com"
          value={formData.email}
          onChange={handleChange}
          className="flex-1 p-3 border rounded-lg text-base"
        />
      </div>

      <textarea
        name="message"
        placeholder="Skriv ditt meddelande här..."
        value={formData.message}
        onChange={handleChange}
        rows={5}
        className="w-full p-3 border rounded-lg text-base mb-6"
        required
      ></textarea>

        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={formData.message.trim() === ""}
        >
          Skicka
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
    </form>
  );
}