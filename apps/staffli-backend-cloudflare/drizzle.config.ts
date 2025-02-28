import type { Config } from "drizzle-kit"
import { defineConfig } from "drizzle-kit"

export default defineConfig({
  out: "./migrations",
  schema: "./src/db/schema",
  dialect: "postgresql",
  casing: "snake_case"
}) satisfies Config
