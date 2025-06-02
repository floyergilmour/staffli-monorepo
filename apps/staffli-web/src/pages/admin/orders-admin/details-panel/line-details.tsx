import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { prettyCurrency } from "@staffli/commons/utils/currency"
import { Button } from "@staffli/ui/components/button"
import { OrderLine } from "@staffli/staffli-backend/src/db/schema/order_lines.ts"
import { Image } from "@staffli/staffli-backend/src/db/schema/images.ts"
import { prettyName } from "@staffli/commons/utils/string"

type Props = {
  line: {
    orderLines: OrderLine
    images: Image[]
  }
}

export function LineDetails(props: Props) {
  const { line } = props
  const { orderLines, images } = line
  console.log(images)
  const frontCover = images.find(image => image.type === "front_cover")
  const backCover = images.find(image => image.type === "back_cover")
  const blockImages = images.filter(image => image.type === "internal")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Items</CardTitle>
        <CardDescription>Products in this order</CardDescription>
      </CardHeader>
      <CardContent>
        <div key={orderLines.id}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Product
              </p>
              <p>{orderLines.productName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Quantity
              </p>
              <p>{orderLines.quantity}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Price</p>
              <p>
                {prettyCurrency(
                  orderLines.amountMinor / 100,
                  orderLines.currency
                )}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Number of Images
              </p>
              <p>{orderLines.numberOfImages}</p>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Customer Prompt
            </p>
            <p className="mt-4 p-4 bg-muted rounded-md">
              {orderLines.customerPrompt}
            </p>
          </div>

          {orderLines.recipientName && (
            <div className="mb-4">
              <p className="text-sm font-medium text-muted-foreground">
                Recipient
              </p>
              <p>{orderLines.recipientName}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-4">
            {orderLines.coverPdfUrl && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={orderLines.coverPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Cover PDF
                </a>
              </Button>
            )}
            {orderLines.blockPdfUrl && (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={orderLines.blockPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Block PDF
                </a>
              </Button>
            )}
          </div>

          <div className="flex gap-3">
            {[frontCover, backCover]
              .filter((cover) => cover != undefined)
              .map((cover) => {
                return (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">
                      {prettyName(cover?.type)}
                    </h4>
                    <div
                      key={cover.id}
                      className="aspect-square relative rounded-md overflow-hidden border"
                    >
                      <img
                        src={cover.storageUrl!}
                        alt="image"
                        className="object-cover w-full h-full"
                      />
                      <span className="absolute bottom-1 right-1 bg-background/70 text-xs px-1 rounded">
                        {cover.reviewStatus}
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
          {blockImages.length > 0 && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Images
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {blockImages.map((image) => (
                  <div
                    key={image.id}
                    className="aspect-square relative rounded-md overflow-hidden border"
                  >
                    <img
                      src={image.storageUrl!}
                      alt="image"
                      className="object-cover w-full h-full"
                    />
                    <span className="absolute bottom-1 right-1 bg-background/70 text-xs px-1 rounded">
                      {image.reviewStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
