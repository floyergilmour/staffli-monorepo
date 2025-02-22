export function prettyCurrency(amount: number, currency: string) {
  try {
    return Intl.NumberFormat("sv-SE", {
      currency: currency,
      style: "currency",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error formatting currency: ${error.message}`)
    }
    console.error("Error formatting currency")
    return "-"
  }
}
