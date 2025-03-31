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
import BackgroundPattern from "./background-pattern.tsx"
import { TopBar } from "../../components/topbar.tsx"
import { useState } from "react"
import { Wand2 } from "lucide-react"
import { Steps } from "src/components/steps.tsx"

export default function Home() {
  const { images } = usePreviewStore()
  const [isLoading, setIsLoading] = useState<boolean>(false)

  return (
    <>
      <TopBar></TopBar>
      <div className="min-h-[calc(100vh-65px)] flex flex-col justify-between gap-y-8">
        <BackgroundPattern className="flex flex-col items-center align-middle justify-center gap-y-10">
          <span className="h-full font-bold text-6xl md:text-9xl text-background drop-shadow-[0_3.2px_8.2px_rgba(10,0,10,1)] animate-slidein-300 opacity-0">
            staffli
          </span>
          <span className="h-full font-bold text-4xl md:text-7xl text-background drop-shadow-[0_3.2px_8.2px_rgba(10,0,10,1)] animate-slidein-700 opacity-0 text-center mx-auto">
            magiska målarböcker
          </span>
        </BackgroundPattern>

        <div className="min-w-6xl flex flex-col items-center justify-center space-y-8 mx-2 md:mx-0">
          <Card className="w-full md:w-2/3 lg:w-1/2">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-center text-foreground">
              Vägen till dina drömmars målarbok
              </CardTitle>
            </CardHeader>
            <CardContent>
            <Steps /> 
            </CardContent>
          </Card>
          </div>

        <div className="min-w-6xl flex flex-col items-center justify-center space-y-8 mx-2 md:mx-0">
          <Card className="w-full md:w-2/3 lg:w-1/2">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-center text-foreground">
                {isLoading ?
                  <span className="flex items-center justify-center gap-x-3">
                    <text>Skapar test bilder</text>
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

        <Footer />
      </div>
    </>
  )
}
