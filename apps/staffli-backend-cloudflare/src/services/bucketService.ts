import { GCPStorageClient } from "../clients/google-cloud-storage"

export class BucketService {
  private client: GCPStorageClient
  readonly bucketBasePath: string

  constructor(client: GCPStorageClient) {
    this.client = client
    this.bucketBasePath = `https://storage.googleapis.com/${this.client.bucketName}`
  }

  /**
   * Save a resource to a GCS bucket
   * @param resourceUrl The URL of the resource to save
   * @param saveToPathName The GCS bucket path to save the resource to
   * @param contentType The content type of the resource
   */
  async saveToBucket(
    resourceUrl: string | Uint8Array | ArrayBuffer,
    saveToPathName: string,
    contentType: "image/png" | "application/pdf"
  ): Promise<string> {
    try {
      let buffer: ArrayBuffer
      if (typeof resourceUrl === "string") {
        const response = await fetch(resourceUrl)
        buffer = await response.arrayBuffer()
      } else if (resourceUrl instanceof Uint8Array) {
        //@ts-ignore
        // TODO: Fix this type shit
        buffer = resourceUrl
      } else {
        throw new Error("Invalid resourceUrl")
      }

      const file = this.client.bucket.file(saveToPathName)

      await file.save(Buffer.from(buffer), {
        metadata: {
          contentType: contentType,
          "custom-image-url":
            typeof resourceUrl === "string" ? resourceUrl : undefined,
          "custom-image_name": saveToPathName,
          "custom-created_at": new Date().toISOString()
        }
      })

      return `${this.bucketBasePath}/${saveToPathName}`
    } catch (error) {
      console.error("Failed to persist image:", error)
      throw new Error("Failed to persist image")
    }
  }
}
