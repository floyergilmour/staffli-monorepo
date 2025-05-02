import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { PreviewImages } from "./preview-images"
import CreateBookForm from "./create-book-form"
import { usePreviewStore } from "../../stores/preview-store"
import Footer from "@staffli/ui/components/footer"
import { TopBar } from "../../components/topbar.tsx"
import { useRef, useState } from "react"
import { ChevronRight, Wand2 } from "lucide-react"
import { Steps } from "src/components/steps.tsx"
import { HeroSection } from "./hero-section.tsx"
import { ProductShowcase } from "./product-showcase.tsx"
import { CustomerTestimonials } from "./customer-testimonials.tsx"
import { Button } from "@staffli/ui/components/button"

export default function Home() {
  const { images } = usePreviewStore()
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const scrollToRef = useRef<HTMLDivElement>(null)

  const handleScrollToForm = () => {
    scrollToRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <>
      <TopBar></TopBar>
      <HeroSection >
        <Button size="lg" className="text-lg" onClick={handleScrollToForm}>
          Skapa din egen målarbok nu!
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </HeroSection>
      <ProductShowcase />
      <div className="min-h-[calc(100vh-65px)] flex flex-col justify-between gap-y-8">
        <div className="min-w-6xl flex flex-col items-center justify-center space-y-8 mx-2 md:mx-0 my-20">
              <CardTitle className="text-3xl font-bold text-center text-foreground">
              Vägen till dina drömmars målarbok
              </CardTitle>
            <Steps />
          </div>

        <div ref={scrollToRef} className="min-w-6xl flex flex-col items-center justify-center space-y-8 mx-2 md:mx-0">
          <Card className="w-full md:w-2/3 lg:w-1/2 border-primary shadow-2xl">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-center text-foreground">
                {isLoading ?
                  <span className="flex items-center justify-center gap-x-3">
                    <text>Skapar testbilder</text>
                    <Wand2/>
                  </span> :
                  "Skapa din unika målarbok"
                }
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreateBookForm setIsloading={setIsLoading} />
            </CardContent>
          </Card>
          {images.length > 0 && <PreviewImages images={images} />}
        </div>
        <CustomerTestimonials />
        <Footer />
      </div>
    </>
  )
}
