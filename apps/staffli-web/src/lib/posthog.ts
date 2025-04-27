import posthog from "posthog-js"

const key = import.meta.env.VITE_POSTHOG_KEY
const host = import.meta.env.VITE_POSTHOG_HOST

if (!key || !host) {
  console.error("[PostHog] Missing PostHog env variables:", { key, host })
  throw new Error("Missing PostHog env variables")
} else {
  posthog.init(key, {
    api_host: host,
    capture_pageview: true,
  })
}

export default posthog
