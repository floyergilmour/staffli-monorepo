import { create } from "zustand"
import { persist } from "zustand/middleware"
import { Preferences, PreferencesSchema } from "@staffli/commons/schemas/preference"
import { z } from "zod"

export const CartItemSchema = z.object({
  price: z.number(),
  currency: z.string(),
  quantity: z.number(),
  preferences: PreferencesSchema,
  product_name: z.string(),
  product_id: z.string()
})

export type CartItem = z.infer<typeof CartItemSchema>

interface CartStore {
  // State
  items: CartItem[]
  quantity: number

  // Computed values
  totalQuantity: () => number
  totalAmount: () => number

  // Actions
  addToCart: (item: CartItem) => void
  removeFromCart: (index: number) => void
  clearCart: () => void
  setQuantity: (value: number) => void
}

const arePreferencesEqual = (p1: Preferences, p2: Preferences): boolean => {
  return Object.keys(p1).every((key) => {
    const value1 = p1[key as keyof Preferences]
    const value2 = p2[key as keyof Preferences]

    if (typeof value1 === "object" && value1 !== null) {
      return JSON.stringify(value1) === JSON.stringify(value2)
    }

    return value1 === value2
  })
}

const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      quantity: 1,

      // Computed values
      totalQuantity: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
      totalAmount: () => {
        return get().items.reduce(
          (sum, item) => sum + item.quantity * item.price,
          0
        )
      },

      // Actions
      addToCart: (item) =>
        set((state) => {
          const existingItemIndex = state.items.findIndex((i) =>
            arePreferencesEqual(i.preferences, item.preferences)
          )

          if (existingItemIndex >= 0) {
            const newItems = [...state.items]
            const existingItem = newItems[existingItemIndex]
            newItems[existingItemIndex] = {
              ...existingItem,
              quantity: Math.min(10, existingItem.quantity + item.quantity) // Cap at 10
            }
            return { items: newItems }
          }

          return { items: [...state.items, item] }
        }),

      removeFromCart: (index) =>
        set((state) => ({
          items: state.items.filter((_, i) => i !== index)
        })),

      clearCart: () =>
        set(() => ({
          items: [],
          quantity: 1
        })),

      setQuantity: (value) =>
        set(() => ({
          quantity: Math.max(1, Math.min(10, value)) // Ensure quantity is between 1 and 10
        }))
    }),
    {
      name: "cart-storage", // unique name for localStorage key
      partialize: (state) => ({ items: state.items }) // only persist items array
    }
  )
)

export default useCartStore
