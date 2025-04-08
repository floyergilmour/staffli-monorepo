import posthog from "posthog-js"

const key = import.meta.env.VITE_PUBLIC_POSTHOG_KEY
const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST

if (!key || !host) {
  console.warn("[PostHog] Missing PostHog env variables:", { key, host })
} else {
  posthog.init(key, {
    api_host: host,
    capture_pageview: true,
  })
}

export default posthog