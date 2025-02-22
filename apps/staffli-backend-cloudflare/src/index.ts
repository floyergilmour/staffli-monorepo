import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { PreferencesSchema } from "@commons/schemas/preference"
import { prettyCurrency } from "@commons/utils/currency"
const app = new Hono()

app.use('/*', cors())

app.get('/', (c) => {

  const pref = PreferencesSchema.parse(
    {
      theme: "Rymden",
      characters: "Enhörningar",
      style: "simple and fun",
      number_of_images: 24
    }
  )

  const currency = prettyCurrency(29900, "SEK")

  return c.json({ data: pref, currency: currency }, 201)
})


export default app
