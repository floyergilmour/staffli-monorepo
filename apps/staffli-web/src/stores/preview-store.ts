import { create } from "zustand"
import {
  ImageGenerationResponse,
} from "@staffli/commons/schemas/image-generation-response"
import {
  PreferenceProperties
} from "@staffli/staffli-backend/src/db/schema/preferences.ts"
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

export const usePreviewStore = create<ImageStore>()(
    (set) => ({
  images: [],

  selectedPreference: undefined,
      setPreview: (preview: PreviousPreviews) =>
        set(() => ({
          selectedPreview: preview,
        })),

      selectedPreview: undefined,

      previewHistory: [],

      setPreviewHistory: (preference, imageGenerationResponses) =>
        set((state) => {
          const newPreview = {
            preference: preference,
            timestamp: dayjs(),
            imageGenerationResponses: imageGenerationResponses,
          }
          return {
            previewHistory: [
              ...(state.previewHistory || [])
                .sort((a, b) => b.timestamp.millisecond() - a.timestamp.millisecond())
                .slice(0, 1),
              newPreview,
            ],
            selectedPreview: newPreview,
          }
        }),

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
)
