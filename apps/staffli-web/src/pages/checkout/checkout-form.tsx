import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { AlertCircle } from "lucide-react"
import { useState } from "react"
import { Button } from "@staffli/ui/components/button"
import { useRouter } from "@tanstack/react-router"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders"
export default function CheckoutForm({
  orderId,
  onError
}: {
  clientSecret: string
  orderId: Order["id"]
  onError: (error: Error) => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()
  const [paymentStatus, setPaymentStatus] = useState<string>()
  const router = useRouter()
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsLoading(true)
    setPaymentStatus("Processing payment...")

    try {
      const { error: submitError } = await elements.submit()
      if (submitError) {
        throw submitError
      }

      const returnUrl = router.buildLocation({
        to: "/confirmation",
        search: {
          status: "success",
          orderId: orderId
        }
      }).href

      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/${returnUrl}`
        }
      })

      if (error) {
        setErrorMessage(error.message)
        onError(new Error(error.message))
      }
    } catch (err) {
      console.error("Payment error:", err)
      const error =
        err instanceof Error ? err : new Error("An unexpected error occurred")
      setErrorMessage(error.message)
      onError(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      {errorMessage && (
        <div className="text-red-500 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          {errorMessage}
        </div>
      )}
      {paymentStatus && (
        <div className="text-green-500 text-sm">{paymentStatus}</div>
      )}
      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
        disabled={isLoading || !stripe || !elements}
      >
        {isLoading ? "Genomför betalning..." : "Betala"}
      </Button>
    </form>
  )
}
