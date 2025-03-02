import { z } from "zod"

export enum ShippingLevel {
  Fast = "cp_fast",
  Saver = "cp_saver",
  Ground = "cp_ground",
  Postal = "cp_postal",
  Limited = "cp_limited"
}

// Ref found here: https://docs.cloudprinter.com/client/cloudprinter-core-api-v1-0#add-order
export const ShippingLevelSchema = z.nativeEnum(ShippingLevel)

export enum ItemType {
  Product = "product",
  Cover = "cover",
  Book = "book"
}

export const ItemTypeSchema = z.nativeEnum(ItemType)

const CloudPrinterOrderSchema = z.object({
  apikey: z.string(),

  // The client's (meaning us!) own order reference identifier - this must be unique among all CloudPrinter orders.
  reference: z.string(),

  // Email address of the clints support team for contact regarding processing and production issues.
  email: z.string().email(),

  // End customer sales price ex. vat/tax pr item in selected currency - comma as decimal separator, used for customs.
  price: z.string().optional(),

  // The currency of the end customer sales price - ISO 4217. https://en.wikipedia.org/wiki/ISO_4217
  // E.g. "EUR" or "SEK".
  currency: z.string().optional(),

  // Harmonized code - classify product according to Harmonized System.
  // https://tulltaxan.tullverket.se/arctictariff-public-web/#!/taric/nomenclature/sbn?sd=2025-02-03&d=I&cc=490199&l=sv&ql=sv&ea=false
  // Probably 49019900 for books.
  hc: z.string().optional(),

  addresses: z.array(
    z.object({
      // The type of address - valid values are: "delivery".
      type: z.string(),

      // End customers company name.
      company: z.string().optional(),

      // End customers firstname
      firstname: z.string(),
      // End customers lastname
      lastname: z.string(),
      // End customers street name
      street1: z.string(),
      // End customers street name
      street2: z.string().optional(),
      // End customers zip/postal code
      zip: z.string(),
      // End customers city name
      city: z.string(),
      // End customers state.
      state: z.string().optional(),
      // End customers country - ISO 3166-1 alpha-2. E.g. "SE" for Sweden. https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2
      country: z.string(),
      // End customers email address - used in case of problems during delivery
      email: z.string().email(),
      // End customers phone number - used in case of problems during delivery
      phone: z.string(),

      // End customers identification information. Optional, only used in Brazil.
      // https://docs.cloudprinter.com/client/customer-identification
      // https://docs.cloudprinter.com/client/customer-identification
      customer_identification: z.string().optional()
    })
  ),

  items: z.array(
    z.object({
      // The clients own item reference identifier - this must be unique with in the order.
      reference: z.string(),
      // The name of the product - valid values can be requested via Products Calls.
      product: z.string(),
      // The number of copies to produce of this specific item
      count: z.string(),
      // The preferred shipping level - standard options are: "cp_postal", "cp_ground", "cp_saver", "cp_fast" (required if no "quote" hash is set).
      shipping_level: ShippingLevelSchema,
      // The title of the product.
      title: z.string().optional(),
      // End customer sales price ex. vat/tax in selected currency - comma as decimal separator, used for customs.
      price: z.string().optional(),
      // The currency of the end customer sales price - ISO 4217.
      currency: z.string().optional(),

      // There are a few more optional fields here that seem irrelevant.

      files: z.array(
        z.object({
          // The type of file - valid values are: "product", "cover", "book".
          type: ItemTypeSchema,

          // Url to the product file for the specific item.
          url: z.string().url(),

          // Md5 sum of the file - used for validation.
          md5sum: z.string()
        })
      ),
      options: z.array(
        z.object({
          // The type of option - "total_pages" required for books, adding papertype eg. 130mcg is recomended.
          type: z.string(),
          // The number of times the specific option is used pr item.
          count: z.string()
        })
      )
    })
  )
})

export type CloudPrinterOrder = z.infer<typeof CloudPrinterOrderSchema>

const CloudPrinterOrderResponseSchema = z.object({
  // The clients own (meaning our) order reference identifier.
  order: z.string()
})

export type CloudPrinterOrderResponse = z.infer<
  typeof CloudPrinterOrderResponseSchema
>

const CloudPrinterOrderInfoResponseSchema = z.object({
  reference: z.string(),
  state: z.string(),
  state_code: z.string(),
  order_date: z.string(),
  email: z.string().email(),
  addresses: z.array(
    z.object({
      type: z.string(),
      firstname: z.string(),
      lastname: z.string(),
      street1: z.string(),
      zip: z.string(),
      city: z.string(),
      state: z.string(),
      country: z.string()
    })
  ),
  items: z.array(
    z.object({
      reference: z.string(),
      name: z.string(),
      count: z.string(),
      shipping_option: z.string(),
      tracking: z.string(),
      options: z.array(
        z.object({
          type: z.string(),
          count: z.string()
        })
      ),
      files: z.array(
        z.object({
          type: z.string(),
          url: z.string().url(),
          md5sum: z.string()
        })
      )
    })
  )
})

export type CloudPrinterOrderInfoResponse = z.infer<
  typeof CloudPrinterOrderInfoResponseSchema
>
