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
      images: [...state.images, ...image]
    })),

  removeImage: (url) =>
    set((state) => ({
      images: state.images.filter((img) => img.url !== url)
    })),

  clearImages: () =>
    set({ images: [] })
}))
