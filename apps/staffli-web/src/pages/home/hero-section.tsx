import { Button } from "@staffli/ui/components/button"
import { ChevronRight } from "lucide-react"
import halfColoredImage from "../../assets/half_colored_image.png"
import halfColoredRabit from "../../assets/half_colored_rabit.png"
import halfColoredBusyCafe from "../../assets/half_colored_busy_cafe.png"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"

function ImageSection() {
  return (
    <div className="relative mx-auto max-w-sm md:max-w-non§e">
      <div className="relative rounded-2xl bg-white shadow-lg">
        <img
          src={halfColoredImage}
          width={600}
          height={600}
          alt="half_colored_image.png"
          className="rounded-xl"
        />
      </div>
      <div className="absolute -right-32 top-1/2 hidden rotate-12 rounded-lg bg-white shadow-lg md:block">
        <img
          src={halfColoredRabit}
          width={150}
          height={150}
          alt="Child coloring"
          className="rounded"
        />
      </div>
      <div className="absolute -left-28 top-1/4 hidden -rotate-12 rounded-lg bg-white shadow-lg md:block">
        <img
          src={halfColoredBusyCafe}
          width={150}
          height={150}
          alt="Coloring book page"
          className="rounded"
        />
      </div>
    </div>
  )
}

function TextSection() {
  return (
    <>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
        <div>
          <span className="text-primary">Färgfulla</span> äventyr för{" "}
          <span className="text-secondary">Barn</span>
        </div>
        <div>
          <span className="text-primary">Lugna</span> stunder för{" "}
          <span className="text-secondary">Vuxna</span>
        </div>
      </h1>
      <p className="text-xl text-muted-foreground">
        Upptäck vår kollektion av färgglada målarböcker som inspirerar
        kreativitet och lärande hos barn i alla åldrar.
      </p>
    </>
  )
}

export function HeroSection() {
  const isMobile = useIsMobile()

  let content = null
  if (isMobile) {
    content = (
      <div className="container flex flex-col gap-y-8">
        <TextSection />
        <ImageSection />
        <Button size="lg" className="text-lg">
          Skapa din egen målarbok nu!
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    )
  } else {
    content = (
      <>
        <div className="flex flex-col gap-4">
          <TextSection />
          <Button size="lg" className="text-lg w-fit">
            Skapa din egen målarbok nu!
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        <ImageSection />
      </>
    )
  }
  return (
    <main>
      <section className="overflow-hidden bg-gradient-to-b from-secondary/20 to-background py-16 md:py-24">
        <div className="sm:container grid gap-8 md:grid-cols-2 md:items-center">
          {content}
        </div>
      </section>
    </main>
  )
}
