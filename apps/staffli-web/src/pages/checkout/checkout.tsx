import React, { useState } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import useCartStore from "./../../stores/cart-store"
import CartSummary from "./cart-summary"
import ShippingAddressForm from "./shipping-form"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@staffli/ui/components/button"
import { useNavigate } from "@tanstack/react-router"
import { useRouter } from "@tanstack/react-router"
import { Order } from "@staffli/staffli-backend-cloudflare/src/db/schema/orders.ts"

const StripeComponents = React.lazy(() => import("./stripe-components"))


export default function Checkout() {
  const navigate = useNavigate()
  const { items } = useCartStore()
  const [paymentData, setPaymentData] = useState<{
    clientSecret?: string
    orderId?: number
    amount?: number
  }>({})
  const router = useRouter()

  function getUrl(orderId: Order["id"]){
    return router.buildLocation({
      to: "/confirmation",
      search: {
        status: "success",
        orderId: orderId
      }
    }).href

  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="sm:flex gap-3 space-y-3">
        <Button onClick={() => window.history.back()}>
          <ArrowLeft></ArrowLeft>
        </Button>
        <div className="w-full">
          {!paymentData.clientSecret ? (
            <Card className="bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-3xl font-bold text-center">
                  Kassa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ShippingAddressForm setPaymentData={setPaymentData} />
              </CardContent>
            </Card>
          ) : (
            <React.Suspense
              fallback={
                <Card className="bg-white/80 backdrop-blur">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <p>Loading payment form...</p>
                    </div>
                  </CardContent>
                </Card>
              }
            >
              <StripeComponents
                clientSecret={paymentData.clientSecret}
                orderId={paymentData.orderId!}
                amount={paymentData.amount!}
                currency={items[0]?.currency}
                onError={(error: Error) => {
                  toast.error(
                    <div className="prose">
                      <h3>Fel med betalning</h3>
                      <span>{error.message}</span>
                    </div>
                  )
                  if(paymentData.orderId){
                  navigate({
                    to: getUrl(paymentData.orderId)
                  })
                  }
                }}
              />
            </React.Suspense>
          )}
        </div>
        <CartSummary />
      </div>
    </div>
  )
}
