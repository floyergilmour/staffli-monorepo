import Stripe from "stripe"

const API_VERSION = "2025-02-24.acacia" as const

export const stripeClient = (stripe_secret: string) =>
  new Stripe(stripe_secret, {
    apiVersion: API_VERSION
  })
