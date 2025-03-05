import fs from "fs/promises"

/**
 * Fetches a file (e.g. an image) from a given URL and returns its bytes as a Uint8Array.
 *
 * @param {string} url - The URL of the file to fetch.
 * @returns {Promise<Uint8Array>} - A promise that resolves the file to bytes as a Uint8Array.
 * @throws {Error} - Throws an error if the fetch operation fails.
 */
async function fetchFileAsBinary(url: string): Promise<Uint8Array> {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to fetch file from ${url}: ${response.statusText}`)
    }
    const arrayBuffer = await response.arrayBuffer()
    return new Uint8Array(arrayBuffer)
  }

  /**
   * Retrieves file bytes from a given path or URL.
   * If the path is a URL, it fetches the file from the internet.
   * If the path is a local file path, it reads the file from the file system.
   *
   * @param {string} pathOrUrl - The file path or URL to the file.
   * @returns {Promise<Uint8Array>} - A promise that resolves to the file bytes as a Uint8Array.
   */
  export async function getFileBytes(pathOrUrl: string): Promise<Uint8Array> {
    if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
      return await fetchFileAsBinary(pathOrUrl)
    } else {
      return await fs.readFile(pathOrUrl)
    }
  }
