import { createFileRoute } from '@tanstack/react-router'
import Checkout from "../pages/checkout/checkout.tsx"

export const Route = createFileRoute('/checkout')({
  component: Checkout,
})
