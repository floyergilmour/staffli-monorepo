import { timestamp } from "drizzle-orm/pg-core"
import { z } from "zod"

export const DATETIME_FIELDS = {
  createdAt: timestamp({ mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp({ mode: "date" })
    .$onUpdate(() => new Date())
    .defaultNow()
    .notNull(),
  deletedAt: timestamp({ mode: "date" })
}

export const dateTransformer = z
  .string()
  .or(z.date())
  .transform((val) => (typeof val === "string" ? new Date(val) : val))

export const nullableDateTransformer = z
  .string()
  .or(z.date())
  .nullable()
  .transform((val) => (val && typeof val === "string" ? new Date(val) : val))
