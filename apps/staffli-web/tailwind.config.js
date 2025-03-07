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
  theme: {
    extend: {
      keyframes: {
        slidein: {
          from: {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          to: {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
      },
      animation: {
        "slidein-300": "slidein 1s ease 300ms forwards",
        "slidein-500": "slidein 1s ease 500ms forwards",
        "slidein-700": "slidein 1s ease 700ms forwards",
        "slidein-1000": "slidein 1s ease 1000ms forwards",
        "slidein-1200": "slidein 1s ease 1200ms forwards",
        "slidein-1400": "slidein 1s ease 1400ms forwards",
        "slidein-1600": "slidein 1s ease 1600ms forwards",
        "slidein-1800": "slidein 1s ease 1800ms forwards",
      },
    }
  },
  plugins: []
}
