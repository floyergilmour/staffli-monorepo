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
import { cn } from "@staffli/ui/lib/utils"

export default function CartSummary() {
  const { totalGrossAmount, totalDiscountAmount, totalNetAmount, items } = useCartStore()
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
                <div className="flex flex-wrap gap-1">
                {item.preferences.characters?.map((char, idx) => (
                  <Badge key={`${char}-${idx}`} variant="outline">
                    {char}
                  </Badge>
                ))}
                </div>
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
      <CardFooter className="flex flex-col gap-y-1.5">
        <div className="flex justify-between items-center w-full">
        <h3 >Summa före rabatter</h3>
        <p >
          {prettyCurrency(totalGrossAmount() / 100, items[0]?.currency)}
        </p>
        </div>
        <div className={cn(totalDiscountAmount() ? "text-green-500" : "text-gray-300", "flex justify-between items-center  w-full")}>
          <h3>Rabatt</h3>
          <p >
            {prettyCurrency(totalDiscountAmount() / 100, items[0]?.currency)}
          </p>
        </div>
        <div className="flex justify-between items-center  w-full">
          <h3 className="text-lg font-semibold">Att betala</h3>
          <p className="text-lg font-bold">
            {prettyCurrency(totalNetAmount() / 100, items[0]?.currency)}
          </p>
        </div>
      </CardFooter>
    </Card>
  )
}
