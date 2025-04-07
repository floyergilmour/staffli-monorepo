import posthog from "posthog-js";

/**
 * Tracks an event using PostHog (always) and Facebook Pixel if tracking is enabled.
 *
 * This function checks if tracking is disabled via the "disable_fb_pixel" cookie.
 * If tracking is enabled, it verifies that the Facebook Pixel (`fbq`) is loaded
 * before sending the specified event.
 *
 * @param {string} eventName - The name of the event to track (e.g., "AddToCart", "Purchase", "PageView").
 * @param {Record<string, any>} eventData - An optional object containing additional event data,
 * such as product details, currency, or value.
 *
 * Example Usage:
 * ```typescript
 * trackEvent("AddToCart", {
 *   content_ids: ["product123"],
 *   content_type: "product",
 *   value: 299.99,
 *   currency: "USD",
 * });
 * ```
 *
 * Behavior:
 * - If the "disable_fb_pixel" cookie is set to `"true"`, the function **logs the event** but does not send it.
 * - If Facebook Pixel (`fbq`) is not loaded, it logs a warning and does not send the event.
 * - If tracking is enabled and `fbq` is available, it sends the event to Facebook.
 */
export const trackEvent = (eventName: string, eventData: Record<string, any> = {}) => {
    
    // PostHog can filter on domains so we always track everything.
    posthog.capture(
        eventName, 
        eventData
      );

    // Check if the disable_fb_pixel cookie is set
    const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
        const [name, value] = cookie.split("=");
        acc[name] = value;
        return acc;
    }, {} as Record<string, string>);

    if (cookies["disable_fb_pixel"] === "true") {
        console.log(`[Analytics] Facebook Pixel is disabled for this user.`);
        console.log(`[Analytics] Would otherwise fire Facebook Event: ${eventName}`, eventData);
        return;
    }

    // Ensure Facebook Pixel is loaded before tracking an event
    if ("fbq" in window && typeof window.fbq === "function") {
        console.log(`[Analytics] Tracking Facebook Event: ${eventName}`, eventData);
        window.fbq("track", eventName, eventData);
    } else {
        console.warn(`[Analytics] Facebook Pixel not loaded.`);
    }
};