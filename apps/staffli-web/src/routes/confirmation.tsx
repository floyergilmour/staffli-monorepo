import { createFileRoute } from "@tanstack/react-router"
import Confirmation from "../pages/confirmation/confirmation.tsx"
import { selectOrderSchema } from "@staffli/staffli-backend-cloudflare/src/db/schema/orders.ts"
import { z } from "zod"

const ConfirmationPageParamsSchema = z.object({
  status: z.enum(["success", "failure"]).catch("failure"),
  orderId: selectOrderSchema.shape.id,
})

type ConfirmationPageParams = z.infer<typeof ConfirmationPageParamsSchema>;

export const Route = createFileRoute("/confirmation")({
  component: Confirmation,
  validateSearch: (search: Record<string, unknown>): ConfirmationPageParams => ConfirmationPageParamsSchema.parse(search)})







