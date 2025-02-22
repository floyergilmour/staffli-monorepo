import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { PreferencesSchema } from "@commons/schemas/preference"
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

  return c.json(pref, 201)
})


export default app
