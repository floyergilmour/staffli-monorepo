import { useQuery, UseQueryResult } from "@tanstack/react-query"
import { hcWithType } from "@staffli/staffli-backend/src/hono-client.ts"
import { ApiError } from "../../../errors/ApiError.ts"
import { EnrichedUnfulfilledOrder, enrichedUnfulfilledOrderSchema } from "@staffli/staffli-backend/src/external-schemas/enriched-unfulfilled-order.ts"
import { z } from "zod"

export async function enrichedOrders():Promise<EnrichedUnfulfilledOrder[]> {
  const client = hcWithType(import.meta.env.VITE_BASE_API_URL)
  const response = await client.orders.$get(
    {
      query: {}
    },
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  )

  if (!response.ok) {
    const data = await response.json()
    if (data.name && data.message) {
      throw new ApiError(data)
    }

    throw new Error("An error occured: Could not fetch enriched orders")
  }
  const { data } = await response.json()

  if(!data) return []
  // return data
  const schema = z.array(enrichedUnfulfilledOrderSchema)
  const maybeData = schema.safeParse(data)

  if(maybeData.error){
    console.error(maybeData.error)
    throw new Error(maybeData.error.message)
  }

  console.log(maybeData.data)
  return maybeData.data
}

export default function useEnrichedOrders(
): UseQueryResult<EnrichedUnfulfilledOrder[], Error> {
  return useQuery<EnrichedUnfulfilledOrder[], Error>({
    queryKey: ["enriched-orders", "get"],
    queryFn: () => enrichedOrders(),
    retry: 0
  })
}
