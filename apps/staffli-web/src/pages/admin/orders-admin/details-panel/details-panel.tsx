import { Button } from "@staffli/ui/components/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@staffli/ui/components/tabs"
import OrderDetails from "./order-details.tsx"
import { LineDetails } from "./line-details.tsx"
import { ShippingDetails } from "./shipping-details.tsx"
import { PaymentDetails } from "./payment-details.tsx"
import { EnrichedUnfulfilledOrder } from "@staffli/staffli-backend/src/external-schemas/enriched-unfulfilled-order.ts"

type Props = {
  enrichedOrders: EnrichedUnfulfilledOrder
  setIsDetailOpen: (value: ((prevState: boolean) => boolean) | boolean) => void
}

export function DetailsPanel(props: Props) {
  const { enrichedOrders, setIsDetailOpen } = props
  return (
    <div className="h-full overflow-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          Order Details: {enrichedOrders.order.id}
        </h2>
        <Button size="sm" onClick={() => setIsDetailOpen(false)}>
          Close
        </Button>
      </div>

      <Tabs defaultValue="order">
        <TabsList className="mb-4">
          <TabsTrigger value="order">Order</TabsTrigger>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="shipping">Shipping</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>

        <TabsContent value="order">
          <OrderDetails order={enrichedOrders.order} />
        </TabsContent>

        <TabsContent value="items">
          <div className="flex flex-col gap-y-5">
            {enrichedOrders.lines.map((line, index) => {
              return <LineDetails key={index} line={line} />
            })}
          </div>
        </TabsContent>

        <TabsContent value="shipping">
          {enrichedOrders.shippingAddress && (
            <ShippingDetails shippingAddress={enrichedOrders.shippingAddress} />
          )}
        </TabsContent>

        <TabsContent value="payment">
          {enrichedOrders.payment && <PaymentDetails payment={enrichedOrders.payment} />}
        </TabsContent>
      </Tabs>
    </div>
  )
}
