import { createFileRoute } from "@tanstack/react-router"
import Page from "./../pages/admin/page.tsx"

export const Route = createFileRoute("/admin")({
  component: () => <Page />
})
