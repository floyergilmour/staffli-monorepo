import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { Badge } from "@staffli/ui/components/badge"
import { getStatusColor } from "../orders-admin-page.tsx"
import { prettyDate } from "@staffli/commons/utils/date"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders.ts"

type Props = {
  order: Order
}

export default function OrderDetails(props: Props) {
  const { order } = props
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Information</CardTitle>
        <CardDescription>Details about the order</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Order ID
            </p>
            <p>{order.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <Badge
              variant="outline"
              className={getStatusColor(order.orderStatus)}
            >
              {order.orderStatus}
            </Badge>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Created At
            </p>
            <p>{prettyDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Updated At
            </p>
            <p>{prettyDate(order.updatedAt)}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Total Amount
            </p>
            <p>{prettyCurrency(order.totalAmount / 100, order.currency)}</p>
          </div>
          {order.cloudprinterOrderId && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Cloudprinter Order ID
              </p>
              <p>{order.cloudprinterOrderId}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
