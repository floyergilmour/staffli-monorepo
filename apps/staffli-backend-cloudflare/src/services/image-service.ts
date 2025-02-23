import { Preferences } from "@commons/schemas/preference"
import { generateImage } from "./openai-service"
import { Environment } from "../env"

/**
 * Generates a specified number of images based on the given preferences and prompt.
 *
 * This function uses the OpenAI API to generate images according to the provided preferences,
 * which include the number of images, characters, theme, and style. It returns an array of
 * successfully generated images, each containing a URL and the prompt used.
 *
 * @param envVars - The environment variables.
 * @param {Preferences} preferences - The preferences for image generation, including number of images, characters, theme, and style.
 * @param {string} prompt - The prompt to guide image generation.
 * @returns {Promise<{ url: string; prompt: string }[]>} A promise that resolves to an array of generated images.
 * @throws {Error} If no images are successfully generated.
 */
export async function imageService(envVars: Environment, preferences: Preferences, prompt: string) {
  const { number_of_images, characters, theme, style } = preferences
  const finalPrompt = `Create a black and white line art suitable for a coloring book: ${prompt}. The image should have clear lines, be fairly simple, and be appropriate for children to color.`
  const imagePromises = Array(number_of_images)
    .fill(null)
    .map(() => generateImage(envVars, finalPrompt))
  const results = await Promise.allSettled(imagePromises)
  const images = results
    .map((result, index) => {
      if (result.status === "rejected") {
        return null
      }
      return result.value
    })
    .filter((img): img is { url: string; prompt: string } => img !== null)

  if (images.length === 0) {
    throw new Error("Failed to generate any images")
  }

  return images
}
