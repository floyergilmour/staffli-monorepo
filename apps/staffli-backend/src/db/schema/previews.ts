import { pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import {
  DATETIME_FIELDS,
  dateTransformer,
  nullableDateTransformer
} from "../datetime-fields"
import { z } from "zod"
import { PREFERENCE_FIELDS } from "./preferences"

export const previews = pgTable("previews", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  userId: text(),
  prompt: text().notNull(),
  storageUrl: text().notNull(),
  ...PREFERENCE_FIELDS,
  ...DATETIME_FIELDS
})

export const insertPreviewSchema = createInsertSchema(previews)
export const selectPreviewSchema = createSelectSchema(previews).extend({
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer
})

export type NewPreview = z.infer<typeof insertPreviewSchema>
export type Preview = z.infer<typeof selectPreviewSchema>
