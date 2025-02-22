import { createRootRoute, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { TopBar } from "../components/topbar"

const queryClient = new QueryClient()

export const Route = createRootRoute({
  component: () => (
    <>
      <TopBar></TopBar>
      <hr />
      <QueryClientProvider client={queryClient}>
      <Outlet />
      </QueryClientProvider>
      <TanStackRouterDevtools />
    </>
  ),
})
