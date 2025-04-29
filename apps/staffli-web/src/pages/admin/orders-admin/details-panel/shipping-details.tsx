import { ShippingAddress } from "@staffli/staffli-backend/src/db/schema/shipping_address.ts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"

type Props = {
  shippingAddress: ShippingAddress
}

export function ShippingDetails(props: Props) {
  const { shippingAddress } = props
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shipping Information</CardTitle>
        <CardDescription>Delivery address details</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              First name
            </p>
            <p>{shippingAddress.first_name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Last name
            </p>
            <p>{shippingAddress.last_name}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Contact</p>
            <p>{shippingAddress.email}</p>
            <p>{shippingAddress.phone}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Address</p>
            <p>{shippingAddress.street}</p>
            <p>
              {shippingAddress.city}, {shippingAddress.state}{" "}
              {shippingAddress.zip}
            </p>
            <p>{shippingAddress.country}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
