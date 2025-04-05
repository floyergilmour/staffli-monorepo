import { PDFDocument, rgb } from "pdf-lib"

import { getFileBytes } from "./fileUtils"
import { DataIntegrityError } from "../errors/DataIntegrityError"

const pdfApiUrl = "https://staffli--pdf-api-cover-pdf.modal.run"

// This is the conversion factor from mm to points.
const mmToPoints = 2.83465

/**
 * Generates a PDF by embedding images and creating new pages in an existing PDF template file.
 * The images are read from a directory and must all be PNG files of the same size.
 *
 * Run it like this: tsx utils/pdfUtils.ts
 *
 * @param {string} templateUrl - The file path to the PDF template.
 * @param {string[]} imageUrls - The list of urls to images to embed in the PDF.
 * @param {boolean} isProduction - if code is running production environment or not.
 * @returns {Promise<Uint8Array>} - A promise that resolves to the generated PDF as a Uint8Array.
 */
export async function generatePageblockPDF(
  templateUrl: string,
  imageUrls: string[],
  isProduction: boolean
) {
  const templateBytes = await getFileBytes(templateUrl)
  const pdfDoc = await PDFDocument.load(templateBytes)

  const templatePage = pdfDoc.getPage(0)
  const { width, height } = templatePage.getSize()

  for (const imageUrl of imageUrls) {
    const imageBytes = await getFileBytes(imageUrl)

    // Create a new page by copying the template page.
    const newPage = pdfDoc.addPage([width, height])

    // Draw a black rectangle starting 1 cm into the page.
    const blackStart = 28.35 // 1 cm in points
    newPage.drawRectangle({
      x: blackStart,
      y: blackStart,
      width: width - 2 * blackStart,
      height: height - 2 * blackStart,
      color: rgb(0, 0, 0)
    })

    // Place the image 1 mm into the black background - this creates a black border around the image.
    const imageOffset = blackStart + 2.835 // 1 mm in points
    const embeddedImage = await pdfDoc.embedPng(imageBytes)

    newPage.drawImage(embeddedImage, {
      x: imageOffset,
      y: imageOffset,
      width: width - 2 * imageOffset,
      height: height - 2 * imageOffset
    })
  }

  // Remove the original template page, assuming it's not needed as part of the final PDF.
  // Comment this line if you want to compare the template and the new pages in the output PDF.
  pdfDoc.removePage(0)

  if(isProduction && imageUrls.length != 24) throw new DataIntegrityError("InsufficientNumberOfImages", "We need 24 images", 500)

  // If we only have one or a few images, we want to repeat the first image on all pages to get 24 pages total.
  if(imageUrls.length < 24){
    const page = pdfDoc.getPage(0)
    for (let i = imageUrls.length; i < 24; i++) {
      pdfDoc.addPage(page)
    }
  }

  // Save the updated PDF
  return await pdfDoc.save()
}

/**
 * Generates a cover PDF by combining front and back cover images and the recipient name.
 *
 * @param {string} frontCoverUrl - The file path or URL to the front cover image.
 * @param {string} backCoverUrl - The file path or URL to the back cover image.
 * @param {string} recipientName - The name of the recipient of the book.
 * @returns {Promise<Uint8Array>} - A promise that resolves to the generated PDF as a Uint8Array.
 */
export async function generateCoverPDF(
  frontCoverUrl: string,
  backCoverUrl: string,
  recipientName: string
): Promise<Uint8Array> {

    const frontCoverImageBytes = await getFileBytes(frontCoverUrl)
    const backCoverImageBytes = await getFileBytes(backCoverUrl)
  
    const formData = new FormData();
    formData.append("front_cover_image", new Blob([frontCoverImageBytes]), "front_cover.png");
    formData.append("back_cover_image", new Blob([backCoverImageBytes]), "back_cover.png");
    formData.append("recipient_name", recipientName);

    const response = await fetch(
      pdfApiUrl,
      {
        method: "POST",
        body: formData
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error when generating cover PDF! status: ${response.status}`);
    }

  const blob = await response.blob();
  return blob.arrayBuffer().then((buffer) => new Uint8Array(buffer));
}
