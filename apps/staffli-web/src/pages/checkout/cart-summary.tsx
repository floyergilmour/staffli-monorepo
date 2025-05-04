import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { Separator } from "@staffli/ui/components/separator"
import useCartStore from "../../stores/cart-store.ts"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import { Badge } from "@staffli/ui/components/badge"

export default function CartSummary() {
  const { totalGrossAmount, items } = useCartStore()
  return (
    <Card className="w-full max-w-md h-fit">
      <CardHeader>
        <CardTitle>Varukorg</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div
            key={item.product_id}
            className="flex justify-between items-center"
          >
            <div>
              <h3 className="font-medium">{item.product_name}</h3>
              <h3 className="font-medium">{item.preferences.title}</h3>
              <h3 className="font-medium">{item.preferences.theme}</h3>
              <h3 className="flex gap-x-1 font-medium">
                {item.preferences.characters?.map((char, idx) => (
                  <Badge key={`${char}-${idx}`} variant="outline">{char}</Badge>
                ))}
              </h3>
            </div>
            <p className="text-sm text-gray-500">
              {item.quantity} x{" "}
              {prettyCurrency(item.price / 100, item.currency)}
            </p>
          </div>
        ))}
      </CardContent>
      <Separator className="my-4" />
      <CardFooter className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Summa</h3>
        <p className="text-lg font-bold">
          {prettyCurrency(totalGrossAmount() / 100, items[0]?.currency)}
        </p>
      </CardFooter>
    </Card>
  )
}
