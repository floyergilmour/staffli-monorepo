import type { CartItem } from "@staffli/commons/schemas/cart-item"

export const discountStrategies = {
  /**
   * Calculates a percentage discount for items with a specific product ID when the quantity threshold is met.
   * @param items - Array of cart items to check for discount eligibility
   * @param percentageDiscount - The discount percentage (between 0 and 1)
   * @param numberOfBooksDiscountThreshold - Minimum number of items required to apply the discount
   * @param targetProductId - The product ID to apply the discount to
   * @returns The calculated discount amount or 0 if conditions aren't met
   */
  xPercentDiscountAfterYItems(
    items: CartItem[],
    percentageDiscount: number,
    numberOfBooksDiscountThreshold: number,
    targetProductId: string
  ): number {
    percentageCheck(percentageDiscount)

    const books = items.filter((item) => item.product_id === targetProductId)

    if (books.length === 0) return 0

    const totalNumberOfBooks = books.reduce(
      (sum, item) => sum + item.quantity,
      0
    )

    if (totalNumberOfBooks < numberOfBooksDiscountThreshold) return 0

    const lowestPriceOfItems = Math.min(...books.map((item) => item.price))

    return lowestPriceOfItems * (totalNumberOfBooks - 1) * percentageDiscount
  }
}

/**
 * Validates that a percentage value is between 0 and 1.
 * @param percentage - The percentage value to check (should be between 0 and 1)
 * @throws {RangeError} If the percentage is less than 0, greater than 1, or not a number
 */
export function percentageCheck(percentage: number) {
  if (percentage < 0 || percentage > 1 || isNaN(percentage))
    throw new RangeError(
      `Discount percentage must be a number between 0 and 1: found ${percentage}`
    )
}
