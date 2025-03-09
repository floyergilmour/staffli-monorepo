import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@staffli/ui/components/form"
import { Button } from "@staffli/ui/components/button"
import { Loader2 } from "lucide-react"
import {
  insertShippingAddressSchema,
  NewShippingAddress,
} from "@staffli/staffli-backend/src/db/schema/shipping_address"
import useOrder from "./use-order.tsx"
import { Input } from "@staffli/ui/components/input"
import { isTestEnv } from "../../lib/utils.ts"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders"

interface Props {
  setPaymentData: (data: {
    clientSecret: string
    orderId: Order["id"]
    amount: number
  }) => void
}

export default function ShippingAddressForm({ setPaymentData }: Props) {
  const form = useForm<NewShippingAddress>({
    resolver: zodResolver(insertShippingAddressSchema),
    defaultValues: isTestEnv()
      ? {
          first_name: "Elon",
          last_name: "Musk",
          email: "elon.musk@tesla.com",
          street: "Tesla Road-ster 1",
          city: "Austin",
          state: "Texas",
          zip: "11820",
          country: "USA",
          phone: "+46701234567"
        }
      : {
      country: "Sverige"
      }
  })

  const { mutateAsync, isPending } = useOrder(setPaymentData)

  async function handleSubmit(validData: NewShippingAddress) {
    await mutateAsync({
      images: [],
      shippingAddress: validData
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-8 max-w-3xl mx-auto py-10"
      >
        <FormMessage></FormMessage>
        <span className="grid grid-cols-2 gap-x-3">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Förnamn</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Efternamn</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </span>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder=""
                  type="text"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefon</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder=""
                  type="text"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="street"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gata</FormLabel>
              <FormControl>
                <Input
                  disabled={isPending}
                  placeholder=""
                  type="text"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <span className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stad</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Län</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="zip"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Postnummer</FormLabel>
                <FormControl>
                  <Input
                    disabled={isPending}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Land</FormLabel>
                <FormControl>
                  <Input
                    disabled={true}
                    placeholder=""
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </span>

        {isPending ? (
          <Button disabled>
            <span className="flex items-center gap-x-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <p>Sparar din information...</p>
            </span>
          </Button>
        ) : (
          <Button type="submit">
            Gå vidare till betalning
          </Button>
        )}
      </form>
    </Form>
  )
}
