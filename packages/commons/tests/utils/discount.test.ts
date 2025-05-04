import { describe, expect, it } from "vitest"
import { discountStrategies } from "@staffli/commons/utils/discount"
import type { CartItem } from "@staffli/commons/schemas/cart-item"
import { type PreferenceProperties } from "@staffli/staffli-backend/src/db/schema/preferences.js"


const defaultPreference: PreferenceProperties = {
  title: "Min sämsta bok",
  theme: "Helvetet",
  style: "cozy and comfy",
  number_of_images: 24,
  characters: ["Demoner"]
}

describe("discountStrategies.xPercentDiscountAfterYItems", () => {
  it("testDiscountAppliedWhenThresholdExceeded", () => {
    const items: CartItem[] = [
      {
        price: 10,
        currency: "USD",
        quantity: 3,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-1"
      }
    ]

    const discount = discountStrategies.xPercentDiscountAfterYItems(
      items,
      0.5, // 50% discount
      2, // threshold of 2 books
      "book-1"
    )

    // (3-1) books * 10 price * 0.5 discount = 10
    expect(discount).toBe(10)
  })

  it("testNoDiscountWhenBelowThreshold", () => {
    const items: CartItem[] = [
      {
        price: 10,
        currency: "USD",
        quantity: 1,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-1"
      }
    ]

    const discount = discountStrategies.xPercentDiscountAfterYItems(
      items,
      0.5,
      2,
      "book-1"
    )

    expect(discount).toBe(0)
  })

  it("testDiscountCalculationUsesLowestPrice", () => {
    const items: CartItem[] = [
      {
        price: 20,
        currency: "USD",
        quantity: 1,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-1"
      },
      {
        price: 10,
        currency: "USD",
        quantity: 2,
        preferences: defaultPreference,
        product_name: "Book B",
        product_id: "book-1"
      }
    ]

    const discount = discountStrategies.xPercentDiscountAfterYItems(
      items,
      0.5,
      2,
      "book-1"
    )

    // (3-1) books * 10 price (lowest) * 0.5 discount = 10
    expect(discount).toBe(10)
  })

  it("testThrowsErrorForNegativePercentage", () => {
    const items: CartItem[] = [
      {
        price: 10,
        currency: "USD",
        quantity: 3,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-1"
      }
    ]

    expect(() =>
      discountStrategies.xPercentDiscountAfterYItems(items, -0.1, 2, "book-1")
    ).toThrow(RangeError)
  })

  it("testThrowsErrorForPercentageGreaterThanOne", () => {
    const items: CartItem[] = [
      {
        price: 10,
        currency: "USD",
        quantity: 3,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-1"
      }
    ]

    expect(() =>
      discountStrategies.xPercentDiscountAfterYItems(items, 1.5, 2, "book-1")
    ).toThrow(RangeError)
  })

  it("testNoDiscountWhenNoMatchingProducts", () => {
    const items: CartItem[] = [
      {
        price: 10,
        currency: "USD",
        quantity: 3,
        preferences: defaultPreference,
        product_name: "Book A",
        product_id: "book-2"
      }
    ]

    const discount = discountStrategies.xPercentDiscountAfterYItems(
      items,
      0.5,
      2,
      "book-1"
    )

    expect(discount).toBe(0)
  })
})
