import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text
} from "@react-email/components"
import { Order } from "@staffli/staffli-backend/src/db/schema/orders"
import { OrderLine } from "@staffli/staffli-backend/src/db/schema/order_lines"
import { prettyCurrency } from "./../../commons/src/utils/currency"
import dayjs from "dayjs"
import { Image, selectImagesSchema } from "@staffli/staffli-backend/src/db/schema/images"
import { EnrichedOrder } from "@staffli/staffli-backend/src/external-schemas/enriched-order"

var advancedFormat = require("dayjs/plugin/advancedFormat")
require("dayjs/locale/sv")
dayjs.extend(advancedFormat)

export const DAY_MONTH_YEAR = "dddd Do MMMM YYYY"

function getFrontCoverUrlFromOrderLineId(
  orderId: Order["id"],
  orderLineId: OrderLine["id"],
  images: Image[]
): string {
  const maybeFrontCoverUrl = images.find(
    (image) => image.orderLineId === orderLineId && image.type === "front_cover"
  )

  if (!maybeFrontCoverUrl) {
    const imageUrl = `https://storage.googleapis.com/coloring-book/orderId/${orderId}/orderLineId/${orderLineId}/covers/front_cover`
    console.log(imageUrl)
    return imageUrl
  }

  if( !maybeFrontCoverUrl.storageUrl) {
    throw new Error(`Front cover image for order with orderLineId ${orderLineId} does not have a storageUrl!`)
  }

  return maybeFrontCoverUrl.storageUrl
}

function OrderConfirmation(props: EnrichedOrder) {
  const { order, lines, shippingAddress } = props

  if(!shippingAddress) throw new Error("shipping address is required")

  const orderLines = lines.map(line => line.orderLines)
  const images: Image[] = lines.flatMap(line =>
    line.images.map(image => selectImagesSchema.parse(image))
  )



  return (
    <Html>
      <Head />
      <Preview>Staffli - Orderbekräftelse för {order.id}</Preview>
      <Tailwind>
        <Body className="bg-gray-100 font-sans py-[40px] text-gray-600 text-sm">
          <Container className="bg-white rounded-[8px] mx-auto p-[20px] max-w-[600px]">
            <Section>
              <Heading className="text-[24px] font-bold text-center text-gray-800 my-[20px]">
                Din orderbekräftelse
              </Heading>
              <Text className="mb-[16px]">
                Hej {shippingAddress.first_name}, tack för din beställning hos
                staffli. Här kommer din orderbekräftelse för din beställning.
              </Text>
            </Section>

            <Section>
              <Heading className="text-[18px] font-bold text-gray-800">
                Ordersammanfattning
              </Heading>

              <Section className="mb-8">
                <Row className="">
                  <Column className="w-[30%]">
                    <data>Ordernummer</data>
                  </Column>
                  <Column className="w-[70%] pl-[16px] ">
                    <data> {order.id}</data>
                  </Column>
                </Row>
                <Row>
                  <Column className="w-[30%]">
                    <data>Beställningsdatum</data>
                  </Column>
                  <Column className="w-[70%] pl-[16px] ">
                    <data>
                      {dayjs(order.createdAt)
                        .locale("sv")
                        .format(DAY_MONTH_YEAR)}
                    </data>
                  </Column>
                </Row>
              </Section>

              <Heading className="text-[18px] font-bold text-gray-800 ">
                Varor
              </Heading>

              {orderLines.map((item) => (
                <Section key={item.id} className="mb-4">
                  <Row>
                    <Column className="w-[30%]">
                      <Img
                        src={getFrontCoverUrlFromOrderLineId(order.id, item.id, images)}
                        alt={item.productName}
                        width="100%"
                        height="auto"
                        className="w-full h-auto object-cover rounded-lg"
                      />
                    </Column>
                    <Column className="w-[70%] pl-[16px]">
                      <Text className="text-[16px] font-bold text-gray-800">
                        {item.productName}
                      </Text>
                      <Row className="flex align-top items-top">
                        <Column className="w-[50%]">
                          <data>Antal exemplar: {item.quantity}</data>
                        </Column>
                      </Row>
                      <Row className="flex align-top items-top">
                        <Column className="w-[50%]">
                          <data>Antal bilder: {item.numberOfImages}</data>
                        </Column>
                      </Row>
                      <Row className="flex align-top items-top">
                        <Column className="w-[50%]">
                          <data>Mottagare: {item.recipientName}</data>
                        </Column>
                      </Row>

                      <Text className="text-[16px] font-bold text-gray-800">
                        {prettyCurrency(item.amountMinor / 100, item.currency)}
                      </Text>
                    </Column>
                  </Row>
                </Section>
              ))}

              <Row className="mt-[16px]">
                <Column className="w-[50%]"></Column>
                <Column className="w-[50%]">
                  <Text className="font-bold text-gray-800 text-right">
                    Total:
                    {prettyCurrency(order.totalAmount / 100, order.currency)}
                  </Text>
                </Column>
              </Row>
            </Section>

            <Hr className="border-gray-200 my-[20px]" />

            <Section>
              <Heading className="text-[18px] font-bold text-gray-800 mb-[16px]">
                Address
              </Heading>
              <Row className="flex align-top items-top">
                <Column className="w-[50%]">
                  <data>
                    {shippingAddress.first_name} {shippingAddress.last_name}
                  </data>
                </Column>
              </Row>
              <Row className="flex align-top items-top">
                <Column className="w-[50%]">
                  <data>{shippingAddress.street}</data>
                </Column>
              </Row>
              <Row className="flex align-top items-top">
                <Column className="w-[50%]">
                  <data>
                    {" "}
                    {`${shippingAddress.city}, ${shippingAddress.zip}, ${shippingAddress.country}`}
                  </data>
                </Column>
              </Row>
            </Section>

            <Hr className="border-gray-200 my-[20px]" />

            <Section>
              <Text className="text-gray-500 mb-[8px]">
                För frågor kring produkten eller beställningen, vänligen
                kontakta{" "}
                <Link href="mailto:hej@staffli.se" className="text-blue-600">
                  hej@staffli.se
                </Link>
                .
              </Text>
              <Text className="text-gray-500 mb-[8px]">
                Tack för att du handlar hos staffli!
              </Text>
            </Section>

            <Hr className="border-gray-200 my-[20px]" />

            <Section>
              <Text className="text-[12px] text-gray-400 text-center m-0">
                © {new Date().getFullYear()} Staffli AB. All rights reserved.
              </Text>
              <Text className="text-[12px] text-gray-400 text-center m-0">
                Atlasvägen 41, Nacka
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

const previewProps: EnrichedOrder = {
  order: {
    id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
    userId: "some_user_id",
    orderStatus: "pending",
    totalAmount: 59800,
    currency: "SEK",
    cloudprinterOrderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null
  },
  lines: [
    {
      orderLines:  {
          id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line",
          orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          productId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          productName: "Coloring Book",
          quantity: 1,
          amountMinor: 29900,
          currency: "SEK",
          customerPrompt: "",
          numberOfImages: 24,
          recipientName: "Axel",
          coverPdfUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          blockPdfUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/images/image_23",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null
        },
      preference: {
        id: "123",
        prompt: "hello",
        orderLineId: "23",
        title: "Hello world",
        theme: "university",
        characters: ["troll"],
        style: "fun and comfy",
        number_of_images: 24,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      },
      images: [
        {
          id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderLineId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line",
          originalUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          storageUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          prompt: "Hello",
          type: "front_cover",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          imageIndex: -1,
          reviewStatus: "approved"
        },
        {
          id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderLineId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line-2",
          originalUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          storageUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          prompt: "Hello",
          type: "front_cover",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          imageIndex: -1,
          reviewStatus: "approved"
        }
      ]
    },
    {
      orderLines: {
        id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line-2",
        orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
        productId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
        productName: "Coloring Book",
        quantity: 1,
        amountMinor: 29900,
        currency: "SEK",
        customerPrompt: "",
        numberOfImages: 24,
        recipientName: "Axel",
        coverPdfUrl:
          "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
        blockPdfUrl:
          "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/images/image_23",
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      },
      preference: {
        id: "123",
        prompt: "hello",
        orderLineId: "23",
        title: "Hello world",
        theme: "university",
        characters: ["troll"],
        style: "fun and comfy",
        number_of_images: 24,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null
      },
      images: [
        {
          id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderLineId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line",
          originalUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          storageUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          prompt: "Hello",
          type: "front_cover",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          imageIndex: -1,
          reviewStatus: "approved"
        },
        {
          id: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba",
          orderLineId: "0ea8bda1-89ae-4d97-9627-cb091ebe3caba-order_line-2",
          originalUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          storageUrl:
            "https://storage.googleapis.com/coloring-book/orderId/6f80867d-3c41-488a-a52c-66552a5cbdfc/orderLineId/b5009794-b3c6-40c9-b1e4-b053f97fe19d/covers/front_cover",
          prompt: "Hello",
          type: "front_cover",
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
          imageIndex: -1,
          reviewStatus: "approved"
        }
      ]
    }

  ],
  shippingAddress: {
    id: "123",
    orderId: "123",
    first_name: "Axel",
    last_name: "Norell",
    email: "axel.norell@staffli.se",
    phone: "073456789",
    street: "Regeringsgatan 10",
    city: "Stockholm",
    state: "Stockholm",
    zip: "133 70",
    country: "SE",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null
  },
  payment: {
    id: "123",
    paymentIntentId: "123",
    orderId: "123",
    paymentStatus: "confirmed",
    amountMinor: 123,
    currency: "SEK",
    chargeId: "123",
    paidAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null
  }
}


OrderConfirmation.PreviewProps = previewProps
export default OrderConfirmation
