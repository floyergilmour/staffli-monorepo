import baseConfig from "@staffli/ui/tailwind.config"

/** @type {import("tailwindcss").Config} */
export default {
  presets: [baseConfig],
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}",
    "../../packages/ui/src/**/*.{ts,tsx,js,jsx}"
  ],
  // We inherit from baseConfig, override as you please
  theme: {},
  plugins: []
}
