import { z } from "zod"

export function createPaginatedResponseSchema<T extends z.ZodTypeAny>(
  itemSchema: T
) {
  return z.object({
    data: z.array(itemSchema),
    pagination: z.object({
      previousPage: z.number().positive().optional(),
      page: z.number().positive(),
      nextPage: z.number().positive().optional(),
      limit: z.number().positive(),
      totalItems: z.number().nonnegative(),
      totalPages: z.number().nonnegative()
    })
  })
}

export type PaginatedResponse<T> = z.infer<
  ReturnType<typeof createPaginatedResponseSchema<z.ZodType<T>>>
>
