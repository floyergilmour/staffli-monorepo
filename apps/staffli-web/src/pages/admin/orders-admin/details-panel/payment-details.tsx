import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { Badge } from "@staffli/ui/components/badge"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import { prettyDate } from "@staffli/commons/utils/date"
import { Payment } from "@staffli/staffli-backend/src/db/schema/payment.ts"
import { prettyName } from "@staffli/commons/utils/string"

type Props = {
  payment: Payment
}

export function PaymentDetails(props: Props) {
  const { payment } = props
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Information</CardTitle>
        <CardDescription>Transaction details</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Payment ID
            </p>
            <p>{payment.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <Badge
              variant="outline"
              className={
                payment.paymentStatus === "succeeded"
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              }
            >
              {prettyName(payment.paymentStatus) || "Unknown"}
            </Badge>
          </div>
          {payment.amountMinor && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Amount
              </p>
              <p>
                {prettyCurrency(
                  payment.amountMinor / 100,
                  payment.currency || "USD"
                )}
              </p>
            </div>
          )}
          {payment.paymentIntentId && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Payment Intent ID
              </p>
              <p>{payment.paymentIntentId}</p>
            </div>
          )}
          {payment.chargeId && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Charge ID
              </p>
              <p>{payment.chargeId}</p>
            </div>
          )}
          {payment.paidAt && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Paid At
              </p>
              <p>{prettyDate(payment.paidAt)}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
