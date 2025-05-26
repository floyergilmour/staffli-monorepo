import robotCafe from "../../assets/robots-cafe.png"
import animalsPreschool from "../../assets/animals-preschool.png"
import siblingsCover from "../../assets/liora_front_cover_thumb.webp"
import girlsNight from "../../assets/girls-night.png"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"
import { usePreviewStore } from "../../stores/preview-store.ts"
import { CartItem } from "@staffli/commons/schemas/cart-item"
import { Button } from "@staffli/ui/components/button"
import useCartStore from "../../stores/cart-store.ts"

const pages = 24

const images: (CartItem & {image: string, name: string})[] = [
  {
    name: "Livet som syskon (framsida)",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: siblingsCover,
    preferences: {
      title: "Livet som syskon",
      theme: "Livet som syskon",
      characters: ["11-årig storebror", "9-årig lillasyster", "mamma", "pappa", "hund"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  },

  {
    name: "Djur på förskolan",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: animalsPreschool,
    preferences: {
      title: "Djur på förskolan",
      theme: "Förskolan",
      characters: ["djur"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  },

  {
    name: "Myskväll",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: girlsNight,
    preferences: {
      title: "Myskväll",
      theme: "Myskväll och sleep over med tjejerna",
      characters: ["tjejer", "tonåringar"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  },

  {
    name: "Robotar på café",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: robotCafe,
    preferences: {
      title: "Robotar på café",
      theme: "café",
      characters: ["robotar"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  }
] as const

export function ProductShowcase() {
  const isMobile = useIsMobile()

  const { setPreference } = usePreviewStore()
  const { addToCart } = useCartStore()

  return (
    <section
      id="products"
      className="bg-gradient-to-b from-background to-pink-50 py-16"
    >
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            <span className="text-primary">Skapa</span> något personligt
          </h2>
          <p className="mt-4 text-xl text-muted-foreground max-w-3xl mx-auto">
            Bestäm tema för din målarbok helt fritt
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {images.slice(0, isMobile ? 2 : 4).map((product, index) => (
            <div
              key={index}
              className="group relative rounded-xl border bg-card overflow-hidden shadow-sm transition-all hover:shadow-md"
            >
              <div className="aspect-square relative overflow-hidden">
                <img
                  onClick={() => setPreference(product.preferences)}
                  src={product.image}
                  width={300}
                  height={300}
                  alt={product.preferences.title}
                  className="w-full h-full object-cover hover:cursor-pointer"
                />
              </div>
              <div className="flex justify-between items-center p-4">
                <div>

                <h3 className="font-bold">{product.name}</h3>
                <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  {`${product.preferences.number_of_images} sidor`}
                </span>
                </div>
                <Button onClick={() => addToCart(product)}>Lägg till i korg</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
