import * as crypto from "crypto"
import * as fs from "fs"

/**
 * Computes the MD5 hash of a given input, which can be either a file path or an in-memory buffer.
 *
 * @param input The input to hash, either a string representing a file path or a Buffer.
 * @returns A promise that resolves to the MD5 hash of the input as a hexadecimal string.
 * @throws An error if the input is a file path and the file cannot be read.
 */
export function getMD5(input: string | Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("md5")

    if (Buffer.isBuffer(input)) {
      // If input is a Buffer (in-memory file), hash it directly
      hash.update(input)
      resolve(hash.digest("hex"))
    } else {
      // Otherwise, assume it's a file path and read from disk
      const stream = fs.createReadStream(input)
      stream.on("data", (chunk) => hash.update(chunk))
      stream.on("end", () => resolve(hash.digest("hex")))
      stream.on("error", (err) => reject(err))
    }
  })
}
