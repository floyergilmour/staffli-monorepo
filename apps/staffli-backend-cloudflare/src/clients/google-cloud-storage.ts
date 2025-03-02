import { Bucket, Storage } from "@google-cloud/storage"

interface GCPStorageConfig {
  keyFilename: string
  projectId: string
  bucketName: string
}

export class GCPStorageClient {
  private storage: Storage
  bucket: Bucket
  bucketName: string

  /**
   * Creates a new GCP Storage client
   * @param config - Configuration for GCP Storage
   * @param config.keyFilename - Path to the JSON key file
   * @param config.projectId - GCP project ID
   * @param config.bucketName - GCP bucket name
   */
  constructor(config: GCPStorageConfig) {
    this.bucketName = config.bucketName

    let credentials: any

    try {
      const decodedCredentials = Buffer.from(
        config.keyFilename,
        "base64"
      ).toString("utf-8")
      credentials = JSON.parse(decodedCredentials)

      if (!credentials.client_email || !credentials.private_key) {
        throw new Error("Missing required credential fields")
      }
    } catch (error) {
      console.error("Invalid GCP credentials:", error)
      throw new Error("Invalid GCP credentials format")
    }

    let storageOptions = {
      projectId: config.projectId,
      credentials: credentials
    }
    this.storage = new Storage(storageOptions)
    this.bucket = this.storage.bucket(this.bucketName)
  }

}
