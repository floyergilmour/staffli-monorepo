import { useMutation, UseMutationResult } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { usePreviewStore } from "../../stores/preview-store"
import { ImageGenerationResponse } from "@staffli/commons/schemas/image-generation-response"
import { toast } from "sonner"
import { hcWithType } from "@staffli/staffli-backend/src/hono-client"
import { ApiError } from "../../errors/ApiError.ts"
import posthog from "../../lib/posthog.ts"
import { PreferenceProperties } from "@staffli/staffli-backend/src/db/schema/preferences.ts"

async function generatePreviewImages(
  preferences: PreferenceProperties
): Promise<ImageGenerationResponse[]> {
  const client = hcWithType(import.meta.env.VITE_BASE_API_URL)
  const response = await client.generate_preview.$post(
    {
      json: {
        userId: posthog.get_distinct_id(),
        preference: {
        ...preferences,
        characters: preferences.characters,
        }
      }
    },
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  )

  if (!response.ok) {
    const data = await response.json()
    if (data.name && data.message) {
      throw new ApiError(data)
    }

    throw new Error("An error occurred: Could not generate images")
  }
  return response.json()
}

export default function useGenerateImage(): UseMutationResult<
  ImageGenerationResponse[],
  Error,
  PreferenceProperties,
  unknown
> {
  const { setImages, setPreviewHistory } = usePreviewStore()
  return useMutation<ImageGenerationResponse[], Error, PreferenceProperties, unknown>({
    mutationFn: generatePreviewImages,
    onSuccess: (data, preferences) => {
      setPreviewHistory(preferences, data)
      setImages(data)
    },
    onError: (error) => {
      console.error("Generation error:", error)

      const errorName = error instanceof ApiError ? error.name : "Error"
      const errorMessage = error.message || "Something went wrong"

      toast.error(
        <div className="prose">
          <h3>{errorName}</h3>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{errorMessage}</p>
            </div>
          </div>
        </div>
      )
    }
  })
}
