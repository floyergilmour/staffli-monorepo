import { create } from "zustand"
import { ImageGenerationResponse } from "@staffli/commons/schemas/image-generation-response"

interface ImageStore {
  images: ImageGenerationResponse[]
  setImages: (image: ImageGenerationResponse[]) => void
  removeImage: (url: string) => void
  clearImages: () => void
}

export const usePreviewStore = create<ImageStore>((set) => ({
  images: [],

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
