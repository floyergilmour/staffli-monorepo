import halfColoredBusyCafe from "../../assets/half_colored_busy_cafe.png"
import example1 from "../../assets/product_showcase/product_showcase_example_1.png"
import example2 from "../../assets/product_showcase/product_showcase_example_2.png"
import example3 from "../../assets/product_showcase/product_showcase_example_3.png"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"
import { usePreviewStore } from "../../stores/preview-store.ts"
import { CartItem } from "@staffli/commons/schemas/cart-item"
import { Button } from "@staffli/ui/components/button"
import useCartStore from "../../stores/cart-store.ts"

const pages = 24

const images: (CartItem & {image: string, name: string})[] = [
  {
    name: "Djur på dagis",

    price: 29900,
    currency: "sek",
    quantity: 1,
    image: example2,
    preferences: {
      title: "",
      theme: "Dagis",
      characters: ["krokodil", "flodhäst", "elefant"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  },
  {
    name: "Superhjältar",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: example1,
    preferences: {
      title: "",
      theme: "Barn leker i trädgården",
      characters: ["superhjältar"],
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
    image: example3,
    preferences: {
      title: "",
      theme: "Myskväll och sleep over med tjejerna",
      characters: ["tjejer", "tonåringar"],
      style: "cute and comfy",
      number_of_images: pages,
    },
    product_name: "Målarbok",
    product_id: "0"
  },
  {
    name: "Djur på café",
    price: 29900,
    currency: "sek",
    quantity: 1,
    image: halfColoredBusyCafe,
    preferences: {
      title: "",
      theme: "café",
      characters: ["krokodil", "flodhäst", "elefant"],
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
      className="bg-gradient-to-b from-background to-pink-50 py-16 md:py-24"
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
