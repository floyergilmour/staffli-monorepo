import { useInfiniteQuery, UseInfiniteQueryResult } from "@tanstack/react-query"
import { hcWithType } from "@staffli/staffli-backend/src/hono-client.ts"
import { ApiError } from "../../../errors/ApiError.ts"
import {
  Preview,
  selectPreviewSchema
} from "@staffli/staffli-backend/src/db/schema/previews.ts"
import {
  createPaginatedResponseSchema,
  type PaginatedResponse
} from "@staffli/commons/schemas/pagination-response"

type Props = {
  limit: number
  pageParam: number
}

async function getPreviews({
  limit,
  pageParam
}: Props): Promise<PaginatedResponse<Preview>> {
  const client = hcWithType(import.meta.env.VITE_BASE_API_URL)
  const response = await client.previews.$get({
    query: {
      page: String(pageParam),
      limit: String(limit)
    }
  })

  if (!response.ok) {
    const data = await response.json()
    console.log(`data: ${JSON.stringify(data)}`)
    if (data.name && data.message) {
      console.log(`ApiError: ${JSON.stringify(data)}`)
      throw new ApiError(data)
    }

    throw new Error("An error occurred: Could not fetch previews")
  }

  const data = await response.json()
  const responseSchema = createPaginatedResponseSchema(selectPreviewSchema)

  const maybeData = responseSchema.safeParse(data)

  if (maybeData.error) {
    console.error(maybeData.error)
    throw new Error(maybeData.error.message)
  }

  return maybeData.data
}

export default function useGetPreviews(
  limit: number
): UseInfiniteQueryResult<PaginatedResponse<Preview>, Error> {
  return useInfiniteQuery<
    PaginatedResponse<Preview>,
    Error,
    PaginatedResponse<Preview>,
    readonly ["previews", number]
  >({
    queryKey: ["previews", limit] as const,
    queryFn: (context) =>
      getPreviews({ limit: limit, pageParam: Number(context.pageParam) }),
    initialPageParam: 1 ,
    select: (infiniteData) => {
      const data = infiniteData.pages.flatMap((page) => page.data)
      const lastPage = infiniteData.pages[infiniteData.pages.length - 1]!

      return {
        data: data,
        pagination: lastPage.pagination
      }
    },
    getNextPageParam: (lastPage) => lastPage.pagination?.nextPage || undefined,
    getPreviousPageParam: (firstPage) =>
      firstPage.pagination?.previousPage || undefined
  })
}
