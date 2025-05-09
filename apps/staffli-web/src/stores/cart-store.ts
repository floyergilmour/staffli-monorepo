import { create } from "zustand"
import { persist } from "zustand/middleware"
import { PreferenceProperties } from "@staffli/staffli-backend/src/db/schema/preferences.ts"
import { CartItem } from "@staffli/commons/schemas/cart-item"
import { discountStrategies } from "@staffli/commons/utils/discount"

export interface CartStore {
  // State
  items: CartItem[]

  // Computed values
  totalQuantity: () => number
  totalGrossAmount: () => number
  totalNetAmount: () => number
  totalDiscountAmount: () => number

  // Actions
  addToCart: (item: CartItem) => void
  removeFromCart: (index: number) => void
  clearCart: () => void
}

const arePreferencesEqual = (p1: PreferenceProperties, p2: PreferenceProperties): boolean => {
  return Object.keys(p1).every((key) => {
    const value1 = p1[key as keyof PreferenceProperties]
    const value2 = p2[key as keyof PreferenceProperties]

    if (typeof value1 === "object" && value1 !== null ) {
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

      // Computed values
      totalQuantity: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
      totalGrossAmount: () => {
        return get().items.reduce(
          (sum, item) => sum + item.quantity * item.price,
          0
        )
      },
      totalNetAmount: () => {
        return get().totalGrossAmount() - get().totalDiscountAmount()
      },
      totalDiscountAmount: () => {
        return discountStrategies.xPercentDiscountAfterYItems(get().items, 0.6, 2, "0")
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

    }),
    {
      name: "cart-storage", // unique name for localStorage key
      partialize: (state) => ({ items: state.items }) // only persist items array
    }
  )
)

export default useCartStore
