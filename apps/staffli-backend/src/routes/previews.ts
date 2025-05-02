import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import { ENV_VARS } from "../env"
import PaginationSchema from "@staffli/commons/schemas/pagination-input"
import { database } from "../db"
import { Preview, previews, selectPreviewSchema } from "../db/schema/previews"
import { count } from "drizzle-orm"
import {
  createPaginatedResponseSchema,
  type PaginatedResponse
} from "@staffli/commons/schemas/pagination-response"

const app = new Hono().get(
  "/",
  zValidator("query", PaginationSchema),
  async (c) => {
    try {
      const envVars = ENV_VARS(c.env)
      const input = c.req.valid("query")
      const page = input.page
      const limit = input.limit
      const offset = (input.page - 1) * limit

      const db = database(envVars.DATABASE_URL)

      const result: Preview[] = await db.query.previews.findMany({
        limit: limit,
        offset: offset,
        orderBy: (preview, { desc }) => desc(preview.createdAt)
      })

      const totalCountResult = await db
        .select({ count: count() })
        .from(previews)

      const totalItems = totalCountResult[0].count

      const totalPages = Math.ceil(totalItems / limit)
      const hasNextPage = page < totalPages
      const hasPreviousPage = page > 1

      const responseSchema = createPaginatedResponseSchema(selectPreviewSchema)

      const response: PaginatedResponse<Preview> = responseSchema.parse({
        data: result,
        pagination: {
          previousPage: hasPreviousPage ? page - 1 : undefined,
          page: page,
          nextPage: hasNextPage ? page + 1 : undefined,
          limit: limit,
          totalItems: totalItems,
          totalPages: totalPages
        }
      })

      return c.json(response, 201)
    } catch (error) {
      if (error instanceof Error) {
        return c.json(
          {
            name: error.name,
            message: error.message
          },
          400
        )
      }

      return c.json(
        {
          name: "Could not fetch previews",
          message: "PreviewError"
        },
        500
      )
    }
  }
)

export default app
