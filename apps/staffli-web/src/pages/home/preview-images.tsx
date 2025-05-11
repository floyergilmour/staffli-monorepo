import { Card, CardContent } from "@staffli/ui/components/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious
} from "@staffli/ui/components/carousel"
import { AspectRatio } from "@staffli/ui/components/aspect-ratio"
import { PreviousPreviews } from "../../stores/preview-store.ts"
import dayjs from "dayjs"
import { useIsMobile } from "@staffli/ui/hooks/use-mobile"

export function PreviewImages(props: { previewHistory: PreviousPreviews[] }) {
  const { previewHistory } = props
  const isMobile = useIsMobile()

  const latestPreview = previewHistory.sort((a, b) => dayjs(b.timestamp).millisecond() - dayjs(a.timestamp).millisecond() )[0]

  return (
    <div className="space-y-4 mt-6 w-full md:w-2/3 lg:w-1/2">
      {!isMobile &&
        <div className="flex items-center gap-x-3">
          <span className="flex flex-col font-bold text-xl">
            <label>Dina</label>
            <label>förhandsgranskningar</label>
          </span>
          {previewHistory.map((prev, index) => {
            const imageThumbnail = prev.imageGenerationResponses[0]
            return (
              <div className="relative w-fit">
                <img
                  alt={String(index)}
                  key={index}
                  src={`data:image/png;base64,${imageThumbnail.base64}`}
                  className="rounded-full object-cover max-w-[5rem] border-2 border-primary hover:cursor-pointer hover:shadow hover:scale-105 duration-500"
                />
                <label className="flex absolute bottom-0 right-0 text bg-primary text-primary-foreground w-5 h-5 rounded-full items-center justify-center">
                  {index + 1}
                </label>
              </div>
            )
          })}
        </div>
      }
      <Card className="">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold text-center mb-6">Exempelbilder</h2>
          <p className="text-center mb-6">
            Så här kan det se ut! Notera att dessa exempelbilder inte kommer
            vara med i din bok. Vi genomför även en kvalitetskontroll innan
            leverans för att säkerställa högsta kvalitet.
          </p>

          <Carousel className="w-full max-w-xl mx-auto">
            <CarouselContent>
              {latestPreview.imageGenerationResponses.map((image, index) => (
                <CarouselItem key={index}>
                  <div className="p-1">
                    <AspectRatio ratio={1}>
                      <img
                        src={`data:image/png;base64,${image.base64}`}
                        alt={`Coloring page ${index + 1}`}
                        className="rounded-lg object-cover w-full h-full"
                      />
                    </AspectRatio>
                    <p className="text-sm text-center mt-2 text-gray-600">
                      Sida {index + 1} /{" "}
                      {latestPreview.imageGenerationResponses.length}
                    </p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </CardContent>
      </Card>
    </div>
  )
}
