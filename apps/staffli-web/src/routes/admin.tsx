import { createFileRoute } from "@tanstack/react-router"
import Page from "../pages/admin/orders-admin/orders-admin-page.tsx"

export const Route = createFileRoute("/admin")({
  component: () => <Page />
})
