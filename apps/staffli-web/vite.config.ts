import react from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig } from "vite"
import mdx from "@mdx-js/rollup"
import { TanStackRouterVite } from "@tanstack/router-plugin/vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const proxyTarget = mode === 'production'
    ? 'https://api.staffli.se'
    : 'http://localhost:3000'

  return {
  plugins: [
    TanStackRouterVite({ autoCodeSplitting: true }),
    react({ include: /\.(jsx|js|tsx|ts)$/ }),
    {enforce: 'pre', ...mdx({/* jsxImportSource: …, otherOptions… */})},
  ],
  resolve: {
    alias: {
      "@staffli/ui": path.resolve(__dirname, "../../packages/ui/src"),
      "@staffli/commons": path.resolve(__dirname, "../../packages/commons/src")
    }
  },
    build: {
      outDir: 'dist',    // Explicitly set output directory
      emptyOutDir: true  // Clear the directory before each build
    },
  server: {
    proxy: {
      "/api": proxyTarget
    }
  },
    preview: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: true
        }
      }
    }
  }
})
