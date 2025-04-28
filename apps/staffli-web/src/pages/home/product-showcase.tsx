import halfColoredBusyCafe from "../../assets/half_colored_busy_cafe.png"
import example1 from "../../assets/product_showcase/product_showcase_example_1.png"
import example2 from "../../assets/product_showcase/product_showcase_example_2.png"
import example3 from "../../assets/product_showcase/product_showcase_example_3.png"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"

const pages = 24

const images = [
  {
    title: "Djur på dagis",
    price: 299,
    image: example2,
    pages: pages
  },
  {
    title: "Superhjältar",
    price: 299,
    image: example1,
    pages: 24
  },

  {
    title: "Myskväll",
    price: 299,
    image: example3,
    pages: pages
  },
  {
    title: "Djur på café",
    price: 299,
    image: halfColoredBusyCafe,
    pages: pages
  }
] as const

export function ProductShowcase() {
  const isMobile = useIsMobile()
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
              <div className="aspect-square overflow-hidden">
                <img
                  src={product.image}
                  width={300}
                  height={300}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold">{product.title}</h3>
                <span className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  {`${product.pages} sidor`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
