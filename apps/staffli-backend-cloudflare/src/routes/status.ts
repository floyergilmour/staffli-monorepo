import { Hono } from "hono"

const app = new Hono()

.get("/", (c) => {
  return c.text("ok", 201)
})

export default app
