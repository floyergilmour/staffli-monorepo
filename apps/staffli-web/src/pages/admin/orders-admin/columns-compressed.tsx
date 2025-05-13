import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"
import { OrderLine } from "@staffli/staffli-backend/src/db/schema/order_lines.ts"
import { Image } from "@staffli/staffli-backend/src/db/schema/images.ts"
import { ShippingAddress } from "@staffli/staffli-backend/src/db/schema/shipping_address.ts"
import { Payment } from "@staffli/staffli-backend/src/db/schema/payment.ts"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@staffli/ui/components/button"
import { Eye } from "lucide-react"
import dayjs from "dayjs"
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

export const columnsCompressed: ColumnDef<EnrichedUnfulfilledOrder>[] = [
  {
    accessorKey: "order.id",
    header: "Order ID",
    cell: ({ row }) => (
      <div className="font-medium">{row.original.order.id}</div>
    )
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
    }  },
  {
    accessorKey: "order.createdAt",
    header: "Date",
    cell: ({ row }) => dayjs(row.original.order.createdAt).format("YYYY-MM-DD")
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const meta = table.options.meta as { onViewDetails: (index: number) => void }
      return (
        <Button size="sm" onClick={() => meta?.onViewDetails(row.index)}>
          <Eye className="h-4 w-4" />
        </Button>
      )
    },
  },
]
