import react from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const proxyTarget = mode === 'production'
    ? 'https://api.staffli.se'
    : 'http://localhost:3000'

  return {
  plugins: [react()],
  resolve: {
    alias: {
      "@staffli/ui": path.resolve(__dirname, "../../packages/ui/src/")
    }
  },
  server: {
    proxy: {
      "/api": "http://localhost:3000"
    }
  }
  }
})
