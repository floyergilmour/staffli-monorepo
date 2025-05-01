import { z } from "zod"

const PaginationSchema = z.object({
  limit: z.coerce.number(),
  page: z.coerce.number()
})

export default PaginationSchema
