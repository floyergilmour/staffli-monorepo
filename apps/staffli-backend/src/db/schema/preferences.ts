import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createSelectSchema } from "drizzle-zod"
import {
  DATETIME_FIELDS,
  dateTransformer,
  nullableDateTransformer
} from "../datetime-fields"
import { relations, sql } from "drizzle-orm"
import { z } from "zod"
import { order_lines } from "./order_lines"

export const PREFERENCE_FIELDS = {
  title: text().notNull(),
  theme: text().notNull(),
  characters: text().array().notNull().default(sql`ARRAY
    []::text[]`),
  style: text().notNull(),
  number_of_images: integer().notNull(),
}

export const preferences = pgTable("preferences", {
  id: text()
    .$defaultFn(() => crypto.randomUUID().toString())
    .primaryKey(),
  orderLineId: text()
    .notNull()
    .references(() => order_lines.id),
  prompt: text().notNull(),
  ...PREFERENCE_FIELDS,
  ...DATETIME_FIELDS
})

export const insertPreferencesSchema = createInsertSchema(preferences)
export const insertPreferencePropertiesSchema = insertPreferencesSchema.pick({ title: true, theme: true, characters: true, style: true, number_of_images: true })
  .extend({
    title: z.string().min(2, { message: "Titel måste vara minst 2 tecken långt" }),
    theme:  z.string().min(2, { message: "Ditt tema måste innehålla minst 2 tecken" }),
    characters: z.array(z.string()).min(1, { message: "Du måste ange minst en figur" }),
  })
export const selectPreferencesSchema = createSelectSchema(preferences).extend({
  createdAt: dateTransformer,
  updatedAt: dateTransformer,
  deletedAt: nullableDateTransformer
})

export type NewPreference = z.infer<typeof insertPreferencesSchema>

export type PreferenceProperties = z.infer<typeof insertPreferencePropertiesSchema>

export type Preference = z.infer<typeof selectPreferencesSchema>

export const preferenceRelations = relations(preferences, ({ one }) => ({
  order_lines: one(order_lines, {
    fields: [preferences.orderLineId],
    references: [order_lines.id]
  })
}))
