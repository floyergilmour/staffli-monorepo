import { create } from "zustand"
import { ImageGenerationResponse } from "@staffli/commons/schemas/image-generation-response"
import { PreferenceProperties } from "@staffli/staffli-backend/src/db/schema/preferences.ts"

interface ImageStore {
  images: ImageGenerationResponse[]
  selectedPreference?: PreferenceProperties
  setPreference: (preference: PreferenceProperties) => void
  setImages: (image: ImageGenerationResponse[]) => void
  removeImage: (url: string) => void
  clearImages: () => void
}

export const usePreviewStore = create<ImageStore>((set) => ({
  images: [],

  selectedPreference: undefined,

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
}))
