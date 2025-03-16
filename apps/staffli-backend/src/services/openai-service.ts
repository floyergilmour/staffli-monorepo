import OpenAI from "openai"
import { z } from "zod"
import { Environment } from "../env"
import { OpenAIError } from "../errors/OpenAiError"
import * as HttpStatusCodes from "stoker/http-status-codes";

const ImageGenerationResponseSchema = z.object({
  url: z.string(),
  prompt: z.string()
})

export type ImageGenerationResponse = z.infer<
  typeof ImageGenerationResponseSchema
>

/**
 * Creates an OpenAI client instance using the API key from environment variables.
 * Throws an error if the API key is not configured.
 *
 * @returns {OpenAI} An instance of the OpenAI client.
 */
function createOpenAIClient(apiKey: string) {
  return new OpenAI({
    apiKey: apiKey,
    maxRetries: 3, // Add retries for transient errors
    timeout: 30000 // 30 second timeout
  })
}

export type OpenAiClient = ReturnType<typeof createOpenAIClient>

/**
 * Generates an image based on the provided prompt using the OpenAI API.
 * Logs the process and handles errors with detailed messages.
 *
 * @param envVars - The environment variables.
 * @param {string} prompt - The prompt to generate the image from.
 * @returns {Promise<{ url: string, prompt: string }>} A promise that resolves to an object containing the image URL and the prompt.
 * @throws Will throw an error if the image generation fails or if there are issues with the API request.
 */
export async function generateImage(
  envVars: Environment,
  prompt: string
): Promise<ImageGenerationResponse> {
  const openai = createOpenAIClient(envVars.OPENAI_API_KEY)
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard"
    })

    console.log("OpenAI API Response status:", response.created)

    // Ensuring we have a valid URL
    if (!response.data?.[0]?.url) {
      throw new Error("Failed to generate image: No URL returned")
    }

    const imageUrl = response.data[0].url
    console.log(
      "Successfully generated image URL:",
      imageUrl.substring(0, 50) + "..."
    )

    return {
      url: imageUrl,
      prompt
    }
  } catch (error: unknown) {
    const err = error as any
    console.error("OpenAI Image Generation Error Details:", {
      message: err.message,
      status: err.status,
      code: err.code,
      type: err.type,
      details: err.response?.data || err
    })

    // Enhance error message based on error type
    if (err.code === "insufficient_quota") {
      throw new OpenAIError(
        "InsufficientQuotaError",
        "OpenAI API quota exceeded. Please try again later or contact support.",
        HttpStatusCodes.PAYMENT_REQUIRED
      )
    } else if (err.code === "rate_limit_exceeded") {
      throw new OpenAIError(
        "RateLimitError",
        "Too many requests. Please wait a moment and try again.",
        HttpStatusCodes.TOO_MANY_REQUESTS
      )
    } else if (err.code === "content_policy_violation") {
      throw new OpenAIError(
        "ContentPolicyViolationError",
        "The image request was flagged by content filters. Please try a different prompt.",
        HttpStatusCodes.FORBIDDEN
      )
    } else if (err.status === 400) {
      throw new OpenAIError(
        "UnknownError",
        "Invalid request. Please check your input and try again.",
        HttpStatusCodes.BAD_REQUEST
      )
    } else if (err.status === 401) {
      throw new OpenAIError(
        "AuthenticationError",
        "Authentication error. Please check your API key configuration.",
        HttpStatusCodes.UNAUTHORIZED
      )
    } else if (err.status === 429) {
      throw new OpenAIError(
        "RateLimitError",
        "Rate limit exceeded. Please wait a moment before trying again.",
        HttpStatusCodes.TOO_MANY_REQUESTS
      )
    } else if (err.status >= 500) {
      throw new OpenAIError(
        "UnknownError",
        "OpenAI service is currently experiencing issues. Please try again later.",
        HttpStatusCodes.INTERNAL_SERVER_ERROR
      )
    }

    // If no specific error was caught, throw a generic error with any available details
    throw new OpenAIError("OpenAIError", "Failed to generate image", HttpStatusCodes.INTERNAL_SERVER_ERROR)
  }
}
