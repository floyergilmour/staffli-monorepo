export function prettyCurrency(amount: number, currency: string, minimumFractionDigits: number = 2, maximumFractionDigits: number = 2): string {
  try {
    return Intl.NumberFormat("sv-SE", {
      currency: currency,
      style: "currency",
      minimumFractionDigits: minimumFractionDigits,
      maximumFractionDigits: maximumFractionDigits
    }).format(amount)
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error formatting currency: ${error.message}`)
    }
    console.error("Error formatting currency")
    return "-"
  }
}
