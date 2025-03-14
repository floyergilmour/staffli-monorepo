import { useQuery, UseQueryResult } from "@tanstack/react-query"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders"
import { hcWithType } from "@staffli/staffli-backend/src/hono-client.ts"
import { ApiError } from "../../errors/ApiError.ts"

export async function confirmationPayment(orderId: Order["id"]): Promise<boolean | null> {
  const client = hcWithType(import.meta.env.VITE_BASE_API_URL)
  const response = await client.payments.$get(
    {
      query: { orderId: orderId }
    },
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  )

  if (!response.ok) {
    const data = await response.json()
    if (data.name && data.message) {
      throw new ApiError(data)
    }

    throw new Error("An error occured: Could not generate images")
  }
  const { data } = await response.json()

  if(!data) return null

  const isPaid = data.paymentStatus === "succeeded"

  if(!isPaid){
    throw new Error(`Payment for orderId ${orderId} is not paid`)
  }

  return isPaid
}

export default function usePaymentConfirmation(
  orderId: Order["id"]
): UseQueryResult<boolean | null, Error> {
  return useQuery<boolean | null, Error>({
    queryKey: ["paymentConfirmation", "get"],
    queryFn: () => confirmationPayment(orderId),
    retry: 10
  })
}
