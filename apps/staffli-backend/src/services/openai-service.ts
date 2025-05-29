import { z } from "zod"
import { createOpenAI } from '@ai-sdk/openai';
import { experimental_generateImage as generateImageSDK, generateObject, generateText as generateTextSDK } from 'ai';

import { Environment } from "../env"
import { OpenAIError } from "../errors/OpenAiError"
import * as HttpStatusCodes from "stoker/http-status-codes"

const ImageDataSchema = z.object({
  base64: z.string(),
  mimeType: z.string().optional()
});

// AI SDK internal response structure
const GenerateImageResponseSchema = z.object({
  images: z.array(ImageDataSchema).nonempty(),
  warnings: z.array(z.string()).optional(),
  responses: z.array(z.any())
});

const ImageGenerationResponseSchema = z.object({
    base64: z.string(),
    prompt: z.string()
  })

export type ImageGenerationResponse = z.infer<
  typeof ImageGenerationResponseSchema
>

/**
 * Generates an image based on the provided prompt using the OpenAI API.
 * Logs the process and handles errors with detailed messages.
 *
 * @param envVars - The environment variables.
 * @param {string} prompt - The prompt to generate the image from.
 * @returns {Promise<{ url: Uint8Array, prompt: string }>} A promise that resolves to an object containing the image URL and the prompt.
 * @throws Will throw an error if the image generation fails or if there are issues with the API request.
 */
export async function generateImage(
  envVars: Environment,
  prompt: string,
  imageQuality: "low" | "medium" | "high" = "medium"
): Promise<ImageGenerationResponse> {
  envVars.IS_PRODUCTION ? imageQuality = "high" : imageQuality = "low"
  
  const openai = createOpenAI({
    apiKey: envVars.OPENAI_API_KEY,
  });
  try {
    const sdkResponse = await generateImageSDK({
      model: openai.image('gpt-image-1'),
      prompt,
      size: "1024x1024",
      n: 1,
      providerOptions: {
        openai: {
          quality: imageQuality
        }
      }
    })

    const parsedResponse = GenerateImageResponseSchema.parse(sdkResponse);
    const responseData = parsedResponse.images[0]

    return { prompt, base64: responseData.base64 }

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
    throw new OpenAIError(
      "OpenAIError",
      "Failed to generate image",
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    )
  }
}

/**
 * Generates a single text completion using the OpenAI API.
 * 
 * @param envVars - Environment variables including the OpenAI API key.
 * @param prompt - The input prompt used to guide the text generation.
 * @returns A promise resolving to a single generated text string (which does not include the original prompt).
 */
export async function generateText(envVars: Environment, prompt: string): Promise<string> {
  console.log("Received prompt:", prompt)

  const openai = createOpenAI({
    apiKey: envVars.OPENAI_API_KEY,
  })
  
  const { text } = await generateTextSDK({
    model: openai('gpt-4o-mini'),
    prompt,
  });

  console.log("Generated text:", text)
  return text
}

/**
 * Generates a list of text prompts using a prompt and the OpenAI API with structured output.
 * 
 * @param envVars - Environment variables including the OpenAI API key.
 * @param prompt - The input prompt used to guide the structured text generation.
 * @returns A promise resolving to an array of generated text prompts.
 */
export async function generateTextArray(envVars: Environment, prompt: string): Promise<string[]> {
  console.log("Received prompt:", prompt)
  
  const openai = createOpenAI({
    apiKey: envVars.OPENAI_API_KEY,
  })
  
  const result = await generateObject({
    model: openai('gpt-4o-mini', {
      structuredOutputs: true,
    }),
    schema: z.object({
      prompts: z.array(z.string()),
    }),
    prompt
  })
  
  console.log("Generated text array", JSON.stringify(result.object, null, 2))
  return result.object.prompts
}

