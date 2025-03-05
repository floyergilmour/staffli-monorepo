import { loadStripe } from "@stripe/stripe-js"
import { Elements } from "@stripe/react-stripe-js"
import { AlertCircle } from "lucide-react"

import CheckoutForm from "./checkout-form"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders"

const stripePromise = loadStripe(String(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY), {
  locale: "sv"
})

export default function StripeComponents({
  clientSecret,
  orderId,
  amount,
  currency,
  onError
}: {
  clientSecret: string
  orderId: Order["id"]
  amount: number
  currency: string
  onError: (error: Error) => void
}) {
  if (!stripePromise) {
    return (
      <Card className="bg-white/80 backdrop-blur">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p className="font-semibold">Betalningssystem ej tillgängligt</p>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Betalningssystem ej tillgängligt, vänligen försök igen senare.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white/80 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-pink-600">
          Genomför betalning
        </CardTitle>
        <p className="text-center text-gray-600">
          Summa: {prettyCurrency(amount / 100, currency)}
        </p>
      </CardHeader>
      <CardContent>
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#ec4899"
              }
            }
          }}
        >
          <CheckoutForm
            clientSecret={clientSecret}
            orderId={orderId}
            onError={onError}
          />
        </Elements>
      </CardContent>
    </Card>
  )
}
