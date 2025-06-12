import { ShoppingCart, X } from "lucide-react"
import { useState } from "react"
import { Link } from "@tanstack/react-router"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@staffli/ui/components/sheet"
import { Button } from "@staffli/ui/components/button"
import { ScrollArea } from "@staffli/ui/components/scroll-area"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import useCartStore from "../stores/cart-store"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import { Route as checkoutRoute } from "./../routes/checkout"
import { trackEvent } from "../lib/analytics.ts"
import { Badge } from "@staffli/ui/components/badge"

export function Cart() {
  const { items, removeFromCart, totalQuantity, totalNetAmount, totalDiscountAmount } = useCartStore()

  const [cartOpen, setCartOpen] = useState(false)

  const handleCheckout = () => {
    const checkout = {
      value: totalNetAmount(),
      currency: items.length > 1 ? items[0].currency : null,
      content_ids: items.map((item) => item.product_id),
      num_items: totalQuantity(),
      contents: items.map((item) => {
        return { id: item.product_id, quantity: item.quantity }
      })
    }

    trackEvent("InitiateCheckout", checkout)
    setCartOpen(false)
    //setLocation("/checkout")
  }

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetTrigger asChild>
        <div className="relative cursor-pointer z-50">
          <ShoppingCart className="h-6 w-6" />
          {totalQuantity() > 0 && (
            <span className="absolute -top-2 -right-2 bg-primary text-background rounded-full w-5 h-5 flex items-center justify-center text-xs">
              {totalQuantity()}
            </span>
          )}
        </div>
      </SheetTrigger>
      <SheetContent className="w-[90vw] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold ">Varukorg</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-200px)] mt-4">
          {items.length === 0 ? (
            <p className="text-center text-gray-500 mt-8">
              Din varukorg är tom
            </p>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <Card className="w-full max-w-md h-fit" key={index}>
                  <CardHeader key={index}>
                    <div className="flex justify-between items-start gap-x-4">
                      <div className="min-w-0 flex-1">
                        <CardTitle>Målarbok</CardTitle>
                        <p>{item.preferences.title}</p>
                        <p>{item.preferences.theme}</p>
                        <div className="flex flex-wrap gap-1">
                          {item?.preferences?.characters?.map((char, idx) => (
                            <Badge key={`${char}-${idx}`} variant="outline">{char}</Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-500">
                      {item.quantity} x{" "}
                      {prettyCurrency(
                        (item.price / 100) * item.quantity,
                        item.currency
                      )}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
        {items.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t">
            <div className="flex justify-between mb-4">
              <span>Rabatt:</span>
              <span>
                {prettyCurrency(totalDiscountAmount() / 100, items[0].currency)}
              </span>
            </div>
            <div className="flex justify-between mb-4">
              <span className="font-medium">Summa:</span>
              <span className="font-bold">
                {prettyCurrency(totalNetAmount() / 100, items[0].currency)}
              </span>
            </div>
            <Link to={checkoutRoute.to}>
              <Button className="w-full" onClick={handleCheckout}>
                Fortsätt till kassan
              </Button>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
