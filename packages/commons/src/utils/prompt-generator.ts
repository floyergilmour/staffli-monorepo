import type { Preferences } from "./../schemas/preference.ts"

function generatePromptFromPreferences(preferences: Preferences):string {
  const prompt = `Create a coloring book page featuring ${preferences.characters} in a ${preferences.theme} setting. Make it ${preferences.style} and suitable for children.`
  return `Create a black and white line art suitable for a coloring book: ${prompt}. The image should have clear lines, be fairly simple, and be appropriate for children to color.`
}


export default generatePromptFromPreferences
