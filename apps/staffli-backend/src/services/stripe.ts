import Stripe from "stripe"
import { Order } from "../db/schema/orders"


export class PaymentService {
  private stripe: Stripe
  constructor(stripe: Stripe) {
    this.stripe = stripe
  }

  async createPaymentIntent({
    amount,
    currency,
    orderId
  }: {
    amount: number
    currency: string
    orderId: Order["id"]
  }) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        metadata: {
          order_id: orderId.toString()
        },
        automatic_payment_methods: {
          enabled: true
        }
      })

      if (!paymentIntent || !paymentIntent.client_secret) {
        throw new Error("Failed to create payment intent")
      }

      console.log("Payment Intent created successfully:", {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        status: paymentIntent.status
      })

      return paymentIntent
    } catch (error) {
      console.error("Stripe Payment Intent Error:", error)
      throw error
    }
  }

  async retrievePaymentIntent(paymentIntentId: string) {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId)
    } catch (error) {
      console.error("Error retrieving payment intent:", error)
      throw error
    }
  }
}


export function createPaymentService(stripe: Stripe) {
  return new PaymentService(stripe)
}
