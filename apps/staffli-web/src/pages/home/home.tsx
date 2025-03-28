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

export default function Home() {
  const { images } = usePreviewStore()

  return (
    <>
      <TopBar></TopBar>
      <div className="min-h-[calc(100vh-65px)] flex flex-col justify-between gap-y-48">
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
                Skapa din unika målarbok
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CreateBookForm />
            </CardContent>
          </Card>
          {images.length > 0 && <PreviewImages images={images} />}
        </div>

        <Footer />
      </div>
    </>
  )
}
