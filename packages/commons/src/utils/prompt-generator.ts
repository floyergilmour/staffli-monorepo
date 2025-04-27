import type { NewPreview } from "@staffli/staffli-backend/src/db/schema/previews.js"

function generatePromptFromPreferences(preferences: Pick<NewPreview, "characters" | "theme" | "style">):string {
  const prompt = `Create a coloring book page featuring ${preferences.characters?.join(", ")} in a ${preferences.theme} setting. Make it ${preferences.style} and suitable for children.`
  return `Create a black and white line art suitable for a coloring book: ${prompt}. The image should have clear lines, be fairly simple, and be appropriate for children to color.`
}


export default generatePromptFromPreferences
