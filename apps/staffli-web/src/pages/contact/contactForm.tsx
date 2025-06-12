import { ChevronRight } from "lucide-react";
import { Button } from "@staffli/ui/components/button";
import { useSendContactEmail } from "src/pages/contact/use-send-contact-email.tsx";
import { ContactForm as ContactFormType, ContactFormSchema } from "@staffli/commons/schemas/contact-form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from "@staffli/ui/components/form"
import { Input } from "@staffli/ui/components/input"
import { Textarea } from "@staffli/ui/components/textarea"

export default function ContactForm(): JSX.Element {
  const form = useForm<ContactFormType>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      phone: undefined,
      email: undefined,
      message: undefined,
    }
  })

  const { mutateAsync } = useSendContactEmail();

  const handleSubmit = (validData: ContactFormType): void => {
    mutateAsync(validData);
  };

  return (
    <Form {...form}>
    <form onSubmit={form.handleSubmit(handleSubmit)} className="max-w-2xl mx-auto p-4">
      <h2 className="text-4xl font-extrabold mb-4">Kontakta oss</h2>
      <p className="text-lg mb-6">
        Hör gärna av dig med frågor, förbättringsförslag, eller något helt annat.
        Om du lämnar ditt telefonnummer eller email så svarar vi så fort vi kan!
      </p>

      <div className="flex flex-col gap-4 mb-4">
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="073-123 45 67"
                  type="tel"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="exempel@email.com"
                  type="email"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      <FormField
        control={form.control}
        name="message"
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Textarea
                placeholder="Skriv ditt meddelande här..."
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
        <Button
          type="submit"
          size="lg"

          disabled={!form.formState.isValid}
        >
          Skicka
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
    </Form>
  );
}
