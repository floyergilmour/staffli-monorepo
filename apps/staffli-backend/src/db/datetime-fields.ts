import { timestamp } from "drizzle-orm/pg-core"

export const DATETIME_FIELDS = {
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" })
    .$onUpdate(() => new Date())
    .defaultNow()
    .notNull(),
  deletedAt: timestamp("deleted_at", { mode: "date" })
}
