import { Badge } from "@staffli/ui/components/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from "@staffli/ui/components/card"
import { Preview } from "@staffli/staffli-backend/src/db/schema/previews.ts"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger
} from "@staffli/ui/components/hover-card"
import dayjs from "dayjs"

import relativeTime from "dayjs/plugin/relativeTime"

interface PreviewCardProps {
  preview: Preview
}

dayjs.extend(relativeTime);
export default function PreviewCard({ preview }: PreviewCardProps) {
  return (
    <Card className="overflow-hidden h-full flex flex-col transition-all duration-200 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden">
        <img
          src={preview.storageUrl || "/placeholder.svg"}
          alt={preview.title}
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg line-clamp-2">
          <div>{preview.title}</div>
          <div className="text-sm text-muted-foreground font-normal">{dayjs(preview.createdAt).from(dayjs())}</div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2 flex-grow">
        <HoverCard>
          <HoverCardTrigger className="text-sm text-muted-foreground line-clamp-2 mb-3 hover:cursor-pointer hover:underline underline-offset-2">
            {preview.prompt}
          </HoverCardTrigger>
          <HoverCardContent>{preview.prompt}</HoverCardContent>
        </HoverCard>
        <div className="flex flex-col gap-2 text-md">
          <div className="flex flex-wrap gap-2 justify-between">
            <span>Theme</span>
            <Badge variant="outline">{preview.theme}</Badge>
          </div>
          <div className="flex flex-wrap gap-2 justify-between">
            <span>Style</span>
            <Badge variant="outline">{preview.style}</Badge>
          </div>
          <div className="flex flex-wrap gap-2 justify-between">
            <span>Characters</span>
            <div className="flex flex-wrap gap-2 justify-between items-center">

            {preview.characters.map((char) => (
              <Badge>{char}</Badge>
            ))}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="flex justify-between w-full text-xs text-muted-foreground">
          <span>{preview.number_of_images} images</span>
          {preview.characters.length > 0 && (
            <span>{preview.characters.length} characters</span>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
