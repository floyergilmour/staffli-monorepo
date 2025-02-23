import { z } from "zod"

const EnvironmentSchema = z.object({
  IS_PRODUCTION: z.boolean(),
  OPENAI_API_KEY: z.string(),
})

export type Environment = z.infer<typeof EnvironmentSchema>

export const ENV_VARS = (env: unknown): Environment => {
  return EnvironmentSchema.parse(env)
}
