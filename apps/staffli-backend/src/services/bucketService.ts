import { GCPStorageClient } from "../clients/google-cloud-storage"

export class BucketService {
  readonly bucketBasePath: string
  private client: GCPStorageClient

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
      let buffer: ArrayBuffer | Uint8Array
      if (typeof resourceUrl === "string") {
        const isBase64 = resourceUrl.startsWith("data:") || /^[A-Za-z0-9+/=]+$/.test(resourceUrl.slice(0, 100));

        if (isBase64) {
          const base64String = resourceUrl.startsWith("data:")
            ? resourceUrl.split(",")[1]
            : resourceUrl;
      
            buffer = Buffer.from(base64String, "base64"); 
        } else {
          const response = await fetch(resourceUrl);
          buffer = await response.arrayBuffer();
        }
      } else if (resourceUrl instanceof Uint8Array) {
        //@ts-ignore
        // TODO: Fix this type shit
        buffer = resourceUrl
      } else {
        throw new Error("Invalid resourceUrl")
      }

      const file = this.client.bucket.file(saveToPathName)

      const binaryBuffer = buffer instanceof ArrayBuffer
        ? Buffer.from(buffer)
        : Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength);

      await file.save(binaryBuffer, {
        metadata: {
          contentType: contentType,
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
