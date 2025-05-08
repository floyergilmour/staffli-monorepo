import { useMutation, UseMutationResult } from "@tanstack/react-query"
import { NewShippingAddress } from "@staffli/staffli-backend/src/db/schema/shipping_address"
import { toast } from "sonner"
import useCartStore from "../../stores/cart-store.ts"
import { useNavigate } from "@tanstack/react-router"
import { hcWithType } from "@staffli/staffli-backend/src/hono-client.ts"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"
import { ApiError } from "../../errors/ApiError.ts"
import posthog from "../../lib/posthog.ts"
import type { OrderRequest } from "@staffli/commons/schemas/order-request"

export interface OrderCreated {
  orderId: Order["id"]
  clientSecret: string
  amount: number
}

export async function createOrder(
  orderRequest: OrderRequest
): Promise<OrderCreated> {
  try {
    console.log("createOrder with shippingAddress:", orderRequest.shippingAddress)

    const client = hcWithType(import.meta.env.VITE_BASE_API_URL)
    const response = await client.orders.$post(
      {
        json: orderRequest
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
      throw new ApiError(data)
    }
    return await response.json()
  } catch (error) {
    console.error("Order creation error:", error)
    throw error
  }
}

export default function useOrder(
  setPaymentData: (data: {
    clientSecret: string
    orderId: Order["id"]
    amount: number
  }) => void
): UseMutationResult<OrderCreated, ApiError, any, unknown> {
  const navigate = useNavigate()

  const { items, totalQuantity, totalDiscountAmount, totalNetAmount, totalGrossAmount } = useCartStore()
  return useMutation<OrderCreated, Error, any, unknown>({
    mutationFn: async (data: { shippingAddress: NewShippingAddress }) => {

      const orderRequest: OrderRequest = {
        userId: posthog.get_distinct_id(),
        items: items,
        totalQuantity: totalQuantity(),
        totalGrossAmount: totalGrossAmount(),
        totalNetAmount: totalNetAmount(),
        totalDiscountAmount: totalDiscountAmount(),
        shippingAddress: data.shippingAddress
      }

      return await createOrder(orderRequest)
    },
    onSuccess: (data) => {
      console.log("Order created successfully:", data)
      setPaymentData({
        clientSecret: data.clientSecret,
        orderId: data.orderId,
        amount: data.amount
      })
    },
    onError: (error) => {
      console.error("Order creation failed:", error)
      const errorName = error instanceof ApiError ? error.name : "Okänt fel"
      const errorMessage = error?.message || "Ett fel inträffade"

      toast.error(
        <div className="prose">
          <h3>{errorName}</h3>
          <span>{errorMessage}</span>
        </div>
      )
      navigate({ to: "/" })
    }
  })
}
