import { create } from "zustand"
import {
  ImageGenerationResponse,
} from "@staffli/commons/schemas/image-generation-response"
import {
  PreferenceProperties
} from "@staffli/staffli-backend/src/db/schema/preferences.ts"
import { createJSONStorage, persist } from "zustand/middleware"
import dayjs, { Dayjs } from "dayjs"

export type PreviousPreviews = {
  timestamp: Dayjs
  preference: PreferenceProperties
  imageGenerationResponses: ImageGenerationResponse[]
}

interface ImageStore {
  images: ImageGenerationResponse[]
  selectedPreference?: PreferenceProperties
  setPreview: (preview: PreviousPreviews) => void
  selectedPreview?: PreviousPreviews
  previewHistory?: PreviousPreviews[]
  setPreviewHistory: (preference: PreferenceProperties, imageGenerationResponses: ImageGenerationResponse[]) => void
  setPreference: (preference: PreferenceProperties) => void
  setImages: (image: ImageGenerationResponse[]) => void
  removeImage: (url: string) => void
  clearImages: () => void
}

const getStoredPreviewHistory = (): PreviousPreviews[] => {
  try {
    const stored = localStorage.getItem('preview-storage')
    if (!stored) return []

    const parsed = JSON.parse(stored)
    if (typeof parsed.state.previewHistory) {
      return parsed.state.previewHistory
    } else {
      return []
    }

  } catch (e) {
    console.error('Failed to retrieve preview history from localStorage:', e)
    return []
  }
}


export const usePreviewStore = create<ImageStore>()(
  persist(
    (set) => ({
  images: [],

  selectedPreference: undefined,
      setPreview: (preview: PreviousPreviews) =>
        set(() => ({
          selectedPreview: preview,
        })),

      selectedPreview: getStoredPreviewHistory() ? getStoredPreviewHistory()[0]: undefined,

      previewHistory: getStoredPreviewHistory(),

      setPreviewHistory: (preference, imageGenerationResponses) =>
        set((state) => ({
          previewHistory: [
            ...(state.previewHistory || [])
              .sort((a, b) => b.timestamp.millisecond() - a.timestamp.millisecond())
              .slice(0, 1),
            { preference: preference, timestamp: dayjs(), imageGenerationResponses: imageGenerationResponses }
          ],
        })),

  setPreference: (preference) =>
    set(() => ({
      selectedPreference: preference
    })),

  setImages: (image) =>
    set((state) => ({
      images: [...image, ...state.images]
    })),

  removeImage: (base64) =>
    set((state) => ({
      images: state.images.filter((img) => img.base64 !== base64)
    })),

  clearImages: () => set({ images: [] })
    }),
    {
      name: "preview-storage",
      storage: createJSONStorage(() => localStorage, {
        reviver: (key, value) => {
          if(key === "timestamp" && typeof value === "string"){
            return dayjs(value)
          }
          return value
        },
      }),
      partialize: (state) => ({
        previewHistory: state.previewHistory
      })
    }
  )
)
