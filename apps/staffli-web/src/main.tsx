import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { PostHogProvider } from "posthog-js/react"

import "./index.css"
import "./background.css"
import "./wavy-loader.css"
import "./preview-animation.css"
// Import the generated route tree
import { routeTree } from "./routeTree.gen"
import { Toaster } from "sonner"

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
    <StrictMode>
      <PostHogProvider
        apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY}
        options={{
          api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST
        }}
      >
        <Toaster richColors={true} position="bottom-center" />
        <RouterProvider router={router} />
      </PostHogProvider>
    </StrictMode>
  )
}
