import frontCover from "../../assets/liora_front_cover_thumb.webp"
import backCover from "../../assets/liora_back_cover_thumb.webp"
import coloringPage from "../../assets/liora_page_thumb.webp"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"

function ImageSection() {
  return (
    <div className="space-y-6">
      <div className="hidden text-2xl py-2 px-5 rounded-sm text-center bg-primary text-primary-foreground shadow-2xl md:block w-fit mx-auto">
        Just nu - 60 % rabatt på bok 2 och uppåt!
      </div>
    <div className="relative mx-auto max-w-sm md:max-w-non§e">
      <div className="relative rounded-2xl bg-white shadow-lg">
        <img
          src={frontCover}
          width={600}
          height={600}
          alt="half_colored_image.png"
          className="rounded-xl"
        />
      </div>
      <div className="absolute -right-32 top-1/2 hidden rotate-12 rounded-lg bg-white shadow-lg md:block">
        <img
          src={backCover}
          width={150}
          height={150}
          alt="Child coloring"
          className="rounded"
        />
      </div>
      <div className="absolute -left-28 top-1/4 hidden -rotate-12 rounded-lg bg-white shadow-lg md:block">
        <img
          src={coloringPage}
          width={150}
          height={150}
          alt="Coloring book page"
          className="rounded"
        />
      </div>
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
        Upptäck lugnet som bara en personlig målarbok kan ge - för både stora
        och små.
      </p>
    </>
  )
}

type Props = {
  children: React.ReactNode
}

export function HeroSection(props: Props) {
  const isMobile = useIsMobile()

  let content = null
  if (isMobile) {
    content = (
      <div className="container flex flex-col gap-y-8">
        <TextSection />
        <ImageSection />
        {props.children}
      </div>
    )
  } else {
    content = (
      <>
        <div className="flex flex-col gap-4">
          <TextSection />
          {props.children}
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
