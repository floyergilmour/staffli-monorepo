import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { PreviewImages } from "./preview-images"
import CreateBookForm from "./create-book-form"
import { usePreviewStore } from "../../stores/preview-store"

export default function Home() {

  const { images } = usePreviewStore()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Card className="lab-card">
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
    </div>
  )
}
