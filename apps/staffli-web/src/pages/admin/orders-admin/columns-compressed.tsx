import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"
import { OrderLine } from "@staffli/staffli-backend/src/db/schema/order_lines.ts"
import { Image } from "@staffli/staffli-backend/src/db/schema/images.ts"
import { ShippingAddress } from "@staffli/staffli-backend/src/db/schema/shipping_address.ts"
import { Payment } from "@staffli/staffli-backend/src/db/schema/payment.ts"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@staffli/ui/components/button"
import { Eye } from "lucide-react"
import { EnrichedOrder } from "@staffli/staffli-backend/src/external-schemas/enriched-order.ts"
import dayjs from "dayjs"

export type AdminData = {
  order: Order
  lines: {
    orderLine: OrderLine
    images: Image[]
  }[]
  shippingAddress: ShippingAddress
  payment: Payment
}

export const columnsCompressed: ColumnDef<EnrichedOrder>[] = [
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
    cell: ({ row }) => `${row.original.shippingAddress.first_name} ${row.original.shippingAddress.last_name}`
  },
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
