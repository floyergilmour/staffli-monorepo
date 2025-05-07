import { StrictMode } from "react"
import ReactDOM from "react-dom/client"

import { createRouter, RouterProvider } from "@tanstack/react-router"
import { PostHogProvider } from "posthog-js/react"
import { Toaster } from "sonner"

import "./index.css"
import "./background.css"
import "./wavy-loader.css"
import "./preview-animation.css"
// Import the generated route tree
import { routeTree } from "./routeTree.gen"
import posthog from "./lib/posthog"
import { AuthProvider } from "@propelauth/react"

// Create a new router instance
const router = createRouter({ routeTree })

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById("root")!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <AuthProvider authUrl={import.meta.env.VITE_AUTH_URL!}>
    <StrictMode>
      <PostHogProvider client={posthog}>
        <Toaster
          closeButton={true}
          position="bottom-center"
          />
        <RouterProvider router={router} />
      </PostHogProvider>
    </StrictMode>
    </AuthProvider>
  )
}
