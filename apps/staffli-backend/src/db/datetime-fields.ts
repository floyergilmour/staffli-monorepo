import { timestamp } from "drizzle-orm/pg-core"

export const DATETIME_FIELDS = {
  createdAt: timestamp({ mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp({ mode: "date" })
    .$onUpdate(() => new Date())
    .defaultNow()
    .notNull(),
  deletedAt: timestamp({ mode: "date" })
}
