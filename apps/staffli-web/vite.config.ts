import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@tasks-apps/ui": path.resolve(__dirname, "../../packages/ui/src/*"),
    },
  },
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  }
})
