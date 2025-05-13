import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"
import { Eye } from "lucide-react"
import { OrderLine } from "@staffli/staffli-backend/src/db/schema/order_lines.ts"
import { Image } from "@staffli/staffli-backend/src/db/schema/images.ts"
import { ShippingAddress } from "@staffli/staffli-backend/src/db/schema/shipping_address.ts"
import { Payment } from "@staffli/staffli-backend/src/db/schema/payment.ts"
import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@staffli/ui/components/badge"
import { Button } from "@staffli/ui/components/button"
import { prettyDate } from "@staffli/commons/utils/date"
import { EnrichedUnfulfilledOrder } from "@staffli/staffli-backend/src/external-schemas/enriched-unfulfilled-order.ts"

export type AdminData = {
  order: Order
  lines: {
    orderLine: OrderLine
    images: Image[]
  }[]
  shippingAddress: ShippingAddress
  payment: Payment
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount / 100)
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "failed":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export const columns: ColumnDef<EnrichedUnfulfilledOrder>[] = [
  {
    accessorKey: "order.id",
    header: "Order ID",
    cell: ({ row }) => <div className="font-medium">{row.original.order.id}</div>,
  },
  {
    accessorKey: "order.createdAt",
    header: "Date",
    cell: ({ row }) => prettyDate(row.original.order.createdAt)
  },
  {
    accessorKey: "order.customer",
    header: "Customer",
    cell: ({ row }) => {

      const firstName = row.original?.shippingAddress?.first_name
      const lastName = row.original?.shippingAddress?.last_name

      if (!(firstName && lastName)) {
        return ""
      }

      return `${firstName} ${lastName}`
    }
  },
  {
    accessorKey: "order.orderStatus",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant="outline" className={getStatusColor(row.original.order.orderStatus)}>
        {row.original.order.orderStatus}
      </Badge>
    ),
  },
  {
    accessorKey: "order.totalAmount",
    header: "Amount",
    cell: ({ row }) => formatCurrency(row.original.order.totalAmount, row.original.order.currency),
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const meta = table.options.meta as { onViewDetails: (index: number) => void }
      return (
        <Button size="sm" onClick={() => meta?.onViewDetails(row.index)}>
          <Eye className="h-4 w-4 mr-2" />
          Details
        </Button>
      )
    },
  },
]
