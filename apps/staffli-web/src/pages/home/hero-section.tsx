import lifestylePic from "../../assets/child-parent-kitchen-photo-landscape.webp"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"

function ImageSection() {
  return (
    <div>
      <div className="w-screen mx-[-2rem] md:mx-0 w-full md:w-full">
        <img
          src={lifestylePic}
          alt="coloring-in-kitchen.png"
          className="w-full h-auto"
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
          <span className="text-primary">Kreativt</span> pyssel
        </div>
        <div>
          <span className="text-primary">Lugna</span> stunder
        </div>
      </h1>
      <p className="text-xl text-muted-foreground">
        Upptäck lugnet som bara en personlig målarbok kan ge - för både stora
        och små.
        <br />
        <br />
        <i>Just nu med 60 % rabatt på bok 2 och uppåt!</i>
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
      <div className="container flex flex-col gap-y-4">
        <ImageSection />
        <TextSection />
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
      <section className="overflow-hidden bg-gradient-to-b from-secondary/20 to-background">
        <div className="sm:container grid gap-8 md:grid-cols-2 md:items-center">
          {content}
        </div>
      </section>
    </main>
  )
}
