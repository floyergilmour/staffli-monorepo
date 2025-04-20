import { CheckCircle2, Landmark, PiggyBank, XCircle } from "lucide-react"

import { Button } from "@staffli/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import useCartStore from "../../stores/cart-store.ts"
import { Route } from "../../routes/confirmation.tsx"
import { Link } from "@tanstack/react-router"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"
import { trackEvent } from "../../lib/analytics.ts"
import usePaymentConfirmation from "./use-payment-confirmation"

export default function Confirmation() {
  const { status, orderId } = Route.useSearch()
  const { items, clearCart } = useCartStore()

  const { data: isPaid, isPending, isLoading, isRefetching} =
    usePaymentConfirmation(orderId)

  if (items.length > 0) {
    const purchaseData = {
      content_ids: items.map((item) => item.product_id),
      content_type: "product",
      value: items.reduce((acc, item) => acc + item.price * item.quantity, 0) / 100,
      currency: items[0].currency,
      contents: items.map((item) => {
        return { id: item.product_id, quantity: item.quantity }
      }),
      orderId: orderId,
      num_items: items.reduce((acc, item) => acc + item.quantity, 0)
    }
    trackEvent("Purchase", purchaseData)

    clearCart()
  }

  if (isPending || isLoading || isRefetching) {
    return <PendingComponent />
  }

  if(isPaid === null) return <FailureComponent></FailureComponent>

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              {status === "success" ? (
                <div className="flex items-center justify-center gap-2 ">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                  Beställning bekräftad
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-red-600">
                  <XCircle className="h-8 w-8" />
                  Betalning misslyckades
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === "success" ? (
              <SuccessComponent orderId={orderId} />
            ) : (
              <FailureComponent />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SuccessComponent(props: { orderId: Order["id"] }) {
  return (
    <>
      <p className="text-center text-gray-600">
        Tack! Din beställning kommer skrivas ut och skickas inom kort.
      </p>
      <div className="p-4 rounded-lg">
        <p className="text-center text-2xl font-bold text-gray-600 underline underline-offset-4">
          Order: {props.orderId}
        </p>
      </div>
      <Link to="/" className="flex justify-center">
        <Button>Skapa fler målarböcker</Button>
      </Link>
    </>
  )
}

function FailureComponent() {
  return (
    <>
      <p className="text-center text-gray-600">
        Något gick snett med din betalning. Vänligen försök igen.
      </p>
      <Link to="/" className="flex justify-center">
        <Button>Försök igen</Button>
      </Link>
    </>
  )
}

function PendingComponent() {
  return (
    <main className="min-h-[100vh] flex items-center justify-center diagonal-wavy-pattern text-primary-foreground">
      <div className="flex flex-col items-center align-middle justify-center rounded-full bg-primary size-[30vh] md:size-[40vh] lg:size-[50vh] xl:size-[60vh] outline-4 outline-primary-foreground">
        <h1 className="text-lg md:text-xl lg:text-3xl font-bold text-center">
          Luta dig tillbaka, ta en kaffe och vänta, betalning pågår.
        </h1>

        <div className="flex items-center align-middle justify-center">
          <PiggyBank className="size-14 md:size-24" />
          <div className="loader"></div>
          <Landmark className="size-14 md:size-24" />
        </div>
      </div>
    </main>
  )
}
