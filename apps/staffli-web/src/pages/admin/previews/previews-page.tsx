import useGetPreviews from "./use-get-previews.tsx"
import PreviewCard from "./preview-card.tsx"
import { useInView } from "react-intersection-observer"
import { Button } from "@staffli/ui/components/button"

export default function PreviewsPage() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGetPreviews(10)
  const { ref } = useInView({
    // call `onChange` the first time we go from unseen → seen

    onChange: (visible) => {
      if (visible && hasNextPage) {
        fetchNextPage()
      }
    }
  })

  return (
    <div className="container space-y-20">
      <h1 className="text-2xl font-bold mb-6">
        <div>
          Customer previews
        </div>
        <div className="text-sm text-muted-foreground font-normal">
          {`${data?.pagination.totalItems} previews`}
        </div>
      </h1>
      <div className="grid grid-cols-4 gap-5">
        {data?.data.map((prev, i) => (
          <PreviewCard
            key={i}
            preview={prev}
            {...(i === data.data.length - 1 ? { ref } : {})}
          />
        ))}
      </div>

      <div>
        <Button
          onClick={() => fetchNextPage()}
          disabled={!hasNextPage || isFetchingNextPage}
        >
          {isFetchingNextPage
            ? "Loading more..."
            : hasNextPage
              ? "Load Newer"
              : "Nothing more to load"}
        </Button>
      </div>
    </div>
  )
}
