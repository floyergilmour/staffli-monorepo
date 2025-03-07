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

export default function Home() {
  const { images } = usePreviewStore()

  return (
    <div className="px-4 py-8 min-h-[calc(100vh-65px)] flex flex-col justify-between gap-y-3">
      <div className="min-w-6xl flex flex-col items-center justify-center space-y-8">
        <Card  className="w-full md:w-2/3 lg:w-1/2">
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

        <Footer/>
    </div>
  )
}
