import { useMutation, UseMutationResult } from "@tanstack/react-query"
import { NewShippingAddress } from "@staffli/staffli-backend-cloudflare/src/db/schema/shipping_address"
import { toast } from "sonner"
import useCartStore from "../../stores/cart-store.ts"
import { CartItem } from "@staffli/commons/schemas/cart-item"
import { useNavigate } from "@tanstack/react-router"

export interface OrderCreated {
  orderId: number
  clientSecret: string
  amount: number
}

export async function createOrder(
  cartItems: CartItem[],
  shippingAddress: NewShippingAddress
): Promise<OrderCreated> {
  try {
    console.log("createOrder with shippingAddress:", shippingAddress)
    const response = await fetch(
      `${import.meta.env.VITE_BASE_API_URL}/orders`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cart_items: cartItems,
          shipping_address: shippingAddress
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      const error = new Error(
        data.message || data.error || "Failed to create order"
      )
      ;(error as any).status = response.status
      ;(error as any).response = { data }
      throw error
    }

    return {
      orderId: data.orderId,
      clientSecret: data.clientSecret,
      amount: data.amount
    }
  } catch (error) {
    console.error("Order creation error:", error)
    throw error
  }
}

export default function useOrder(
  setPaymentData: (data: {
    clientSecret: string
    orderId: number
    amount: number
  }) => void
): UseMutationResult<OrderCreated, Error, any, unknown> {
  const navigate = useNavigate()

  const { items } = useCartStore()
  return useMutation<OrderCreated, Error, any, unknown>({
    mutationFn: async (data: { shippingAddress: NewShippingAddress }) => {
      try {
        return await createOrder(items, data.shippingAddress)
      } catch (error) {
        console.error("Order mutation error:", error)
        throw error
      }
    },
    onSuccess: (data) => {
      console.log("Order created successfully:", data)
      setPaymentData({
        clientSecret: data.clientSecret,
        orderId: data.orderId,
        amount: data.amount
      })
    },
    onError: (error: Error) => {
      console.error("Order creation failed:", error)
      toast.error(
        <div className="prose">
          <h3>Ett fel inträffade</h3>
          <span>
            {error.message || "Failed to create order. Please try again."}
          </span>
        </div>
      )
      navigate({ to: "/" })
    }
  })
}
