import { useMutation, UseMutationResult } from "@tanstack/react-query"
import { Preferences } from "@staffli/commons/schemas/preference"
import { AlertCircle } from "lucide-react"
import { usePreviewStore } from "../..//stores/preview-store"
import { ImageGenerationResponse } from "@staffli/commons/schemas/image-generation-response"
import { toast } from "sonner"

async function generatePreviewImages(preferences: Preferences) {
  const response = await fetch(`${import.meta.env.VITE_BASE_API_URL}/generate_preview`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(preferences)
  })

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(
        data.message || data.error || "Failed to generate images"
      )
    ;(error as any).status = response.status
    ;(error as any).response = { data }
    throw error
  }

  return data
}


export default function useGenerateImage(
): UseMutationResult<ImageGenerationResponse[], Error, Preferences, unknown> {
  const { setImages } = usePreviewStore()
  return useMutation<ImageGenerationResponse[], Error, Preferences, unknown>({
    mutationFn: generatePreviewImages,
    onSuccess: (data) => {
      setImages(data)
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to generate images"
      const errorDetails =
        error.response?.data?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        ""

      console.error("Generation error:", {
        message: errorMessage,
        details: errorDetails,
        response: error.response
      })

      toast.error(
        <div className="prose">
          <h3>Error</h3>
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{errorMessage}</p>
              {errorDetails && (
                <p className="text-sm text-muted-foreground mt-1">
                  {errorDetails}
                </p>
              )}
            </div>
          </div>
        </div>
      )
    }
  })
}
