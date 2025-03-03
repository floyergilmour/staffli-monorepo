import type { Config } from "drizzle-kit"
import { defineConfig } from "drizzle-kit"
import { config } from "dotenv"

config({ path: ".dev.vars.local" })

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned")
}

export default defineConfig({
  out: "./migrations",
  schema: "./src/db/schema",
  dialect: "postgresql",
  casing: "snake_case",
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
}) satisfies Config
