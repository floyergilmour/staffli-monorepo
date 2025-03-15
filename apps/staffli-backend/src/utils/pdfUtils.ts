import fontkit from "@pdf-lib/fontkit"
import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib"

import { getFileBytes } from "./fileUtils"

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
 * @returns {Promise<Uint8Array>} - A promise that resolves to the generated PDF as a Uint8Array.
 */
export async function generatePageblockPDF(
  templateUrl: string,
  imageUrls: string[]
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

  // If we only have one or a few images, we want to repeat the first image on all pages to get 24 pages total.
  if (imageUrls.length < 24) {
    const firstImageBytes = await getFileBytes(imageUrls[0]); // Get the first image
  
    for (let i = imageUrls.length; i < 24; i++) {
      const newPage = pdfDoc.addPage([width, height]);
  
      // Draw a black rectangle as the background
      const blackStart = 28.35; // 1 cm in points
      newPage.drawRectangle({
        x: blackStart,
        y: blackStart,
        width: width - 2 * blackStart,
        height: height - 2 * blackStart,
        color: rgb(0, 0, 0),
      });
  
      // Place the first image again
      const imageOffset = blackStart + 2.835; // 1 mm in points
      const embeddedImage = await pdfDoc.embedPng(firstImageBytes);
  
      newPage.drawImage(embeddedImage, {
        x: imageOffset,
        y: imageOffset,
        width: width - 2 * imageOffset,
        height: height - 2 * imageOffset,
      });
    }
  }

  // Save the updated PDF
  return await pdfDoc.save()
}

/**
 * Generates a cover PDF by embedding front and back cover images into a template.
 *
 * @param {string} templateUrl - The file path or URL to the PDF template.
 * @param {string} frontCoverUrl - The file path or URL to the front cover image.
 * @param {string} backCoverUrl - The file path or URL to the back cover image.
 * @param {string} assetsDirPath - The file path or URL to the directory containing assets.
 * @param {string} recipientName - The name of the recipient of the book.
 * @returns {Promise<Uint8Array>} - A promise that resolves to the generated PDF as a Uint8Array.
 */
export async function generateCoverPDF(
  templateUrl: string,
  frontCoverUrl: string,
  backCoverUrl: string,
  assetsDirPath: string,
  recipientName: string
): Promise<Uint8Array> {
  const { pdfDoc, docWidth, docHeight, font } = await loadPdfTemplate(
    templateUrl,
    assetsDirPath
  )
  // Create a new page by copying the template page.
  const newPage = pdfDoc.addPage([docWidth, docHeight])

  // 2.2 mm in points.
  const spineWidth = 2.2 * mmToPoints
  // Not using bleeds at all, would rather fill the pages completely with the pictures.
  const bleed = 0 * mmToPoints
  // The page width is the width of half the document (since the doc has both front and back cover side by side).
  const pageWidth = (docWidth - spineWidth) / 2

  // Draw the front cover on the left half of the document.
  // Origo is in the bottom left corner of the page, so X and & Y grow up towards the right.
  await drawImage(
    frontCoverUrl,
    pdfDoc,
    newPage,
    bleed, // X
    bleed, // Y
    pageWidth - 2 * bleed, // Width
    docHeight - 2 * bleed // Height
  )

  // Draw the back cover on the right half
  await drawImage(
    backCoverUrl,
    pdfDoc,
    newPage,
    pageWidth + spineWidth + bleed, // X
    bleed, // Y
    pageWidth - 2 * bleed, // Width
    docHeight - 2 * bleed // Height
  )

  // Create a rectangle as the background for text on the back cover.
  // Calculate the rectangle's width and height.
  const textBgWidth = pageWidth * 0.6 - 2 * bleed
  const textBgHeight = docHeight * (2 / 3)

  // Calculate lower-center position on the front cover (left half).
  const bgLHeight = docHeight * (1 / 4)
  const bgLWidth = pageWidth * 0.75 - 2 * bleed
  const bgLX = spineWidth + (pageWidth - bgLWidth) / 2
  const bgLY = (docHeight - bgLHeight) / 25

  // Draw the text background rectangle on the left/front cover.
  await drawImage(
    // Export from Excalidraw a single, selected, box with white background and black lines.
    // Use scale: 2, padding: 5. Padding: 0 makes the black lines disappear partly.
    `${assetsDirPath}/cover-text-background.png`,
    pdfDoc,
    newPage,
    bgLX, // X
    bgLY, // Y
    bgLWidth, // Width
    bgLHeight // Height
  )

  const fontSize = 16
  const headerFontSize = 42
  const lineHeight = 22
  const textMarginTopY = 10
  const textMarginX = 20

  // Calculate the starting Y position at the top of the rectangle
  const textX = bgLX + textMarginX // Small padding from the left. X-axis grows towards the right of the page.
  const textYStart = bgLY + bgLHeight - lineHeight - 2 * textMarginTopY // Start at the top of the rectangle. Y-axis grows towards top of page.

  // Set the starting point of text, slightly rto the ight of the rectangle's left edge.
  const headerTextYStart = textYStart - 7 * textMarginTopY

  // Keep whitespace in the string so that the Staffli-logo can fit between the words.
  const text = "En målarbok av               till"
  const headerText = recipientName

  drawFittedText(
    newPage,
    headerText,
    textX,
    headerTextYStart,
    bgLWidth - 2 * textMarginX,
    font,
    headerFontSize
  )
  drawFittedText(
    newPage,
    text,
    textX,
    textYStart,
    bgLWidth - 2 * textMarginX,
    font,
    fontSize
  )

  const logoWidth = textBgWidth / 4
  const logoX = textX + 70 * mmToPoints
  const logoY = textYStart - 7 * mmToPoints

  // Draw the text background rectangle on the right/back cover.
  await drawImage(
    // Exported from Excalidraw at scale: 7, padding: 10.
    // Logo size: 1100 x 600 -> ratio of 1.83
    `${assetsDirPath}/staffli-logo-text.png`,
    pdfDoc,
    newPage,
    logoX, // X
    logoY, // Y
    logoWidth, // Width
    logoWidth / 1.83 // Height
  )

  // Calculate centered position on the back cover (right half).
  const bgX = pageWidth + spineWidth + (pageWidth - textBgWidth) / 2
  const bgY = (docHeight - textBgHeight) / 2

  // Draw the text background rectangle on the right/back cover.
  await drawImage(
    // Export from Excalidraw a single, selected, box with white background and black lines.
    // Use scale: 2, padding: 5. Padding: 0 makes the black lines disappear partly.
    `${assetsDirPath}/cover-text-background.png`,
    pdfDoc,
    newPage,
    bgX, // X
    bgY, // Y
    textBgWidth, // Width
    textBgHeight // Height
  )

  writeBackCoverText(newPage, font, bgX, bgY, textBgWidth, textBgHeight)

  // Remove the original template page, assuming it's not needed as part of the final PDF.
  // Comment this line if you want to compare the template and the new pages in the output PDF.
  pdfDoc.removePage(0)

  return await pdfDoc.save()
}

/**
 * Loads a PDF template by loading a PDF document, registering a custom font,
 * and retrieving the dimensions of the first page.
 *
 * @param {string} templateUrl - The file path or URL to the PDF template.
 * @param {string} assetsDirPath - The file path or URL to the directory containing assets.
 * @returns {Promise<{ pdfDoc: PDFDocument, width: number, height: number, font: PDFFont }>}
 * - A promise that resolves to an object containing the PDF document, page width, height, and embedded font.
 */
async function loadPdfTemplate(
  templateUrl: string,
  assetsDirPath: string
): Promise<{
  pdfDoc: PDFDocument
  docWidth: number
  docHeight: number
  font: PDFFont
}> {
  const pdfDoc = await getPdfDoc(templateUrl)

  // Register fontkit so custom Fonts can be used.
  pdfDoc.registerFontkit(fontkit)

  // Load the font
  const customFontBytes = await getFileBytes(
    `${assetsDirPath}/Excalifont-Regular.woff2`
  )
  const font = await pdfDoc.embedFont(customFontBytes)

  const templatePage = pdfDoc.getPage(0)
  let { width, height } = templatePage.getSize()

  const coversDocWidth = 408.6 * mmToPoints 
  const coversDocHeight = 206 * mmToPoints

  templatePage.setSize(coversDocWidth, coversDocHeight)
  const { width: newWidth, height: newHeight } = templatePage.getSize()
  console.log(`Template page size after resizing: ${newWidth / mmToPoints} x ${newHeight / mmToPoints}`)

  return { pdfDoc, docWidth: newWidth, docHeight: newHeight, font }
}

/**
 * Loads a PDF document from a given URL or file path.
 *
 * @param {string} templateUrl - The file path or URL to the PDF template.
 * @returns {Promise<PDFDocument>} - A promise that resolves to the loaded PDF document.
 */
async function getPdfDoc(templateUrl: string) {
  const templateBytes = await getFileBytes(templateUrl)
  const pdfDoc = await PDFDocument.load(templateBytes)

  return pdfDoc
}

/**
 * Draws an image onto a specified PDF page at a given position and size.
 *
 * @param {string} coverImageUrl - The file path or URL to the image to embed.
 * @param {PDFDocument} pdfDoc - The PDF document where the image will be embedded.
 * @param {PDFPage} pdfPage - The specific page of the PDF where the image will be drawn.
 * @param {number} x - The x-coordinate (in points) where the image will be placed.
 * @param {number} y - The y-coordinate (in points) where the image will be placed.
 * @param {number} width - The width (in points) of the image to be drawn.
 * @param {number} height - The height (in points) of the image to be drawn.
 */
async function drawImage(
  coverImageUrl: string,
  pdfDoc: PDFDocument,
  pdfPage: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const coverImageBytes = await getFileBytes(coverImageUrl)
  const embeddedCoverImage = await pdfDoc.embedPng(coverImageBytes)

  pdfPage.drawImage(embeddedCoverImage, {
    x,
    y,
    width,
    height
  })
}

/**
 * Writes text onto a specified PDF page within a defined background (rectangle) area.
 * This function handles the placement of header text, body text, and a copyright notice.
 *
 * @param {PDFPage} page - The PDF page where the text will be drawn.
 * @param {PDFFont} font - The font to be used for the text.
 * @param {number} bgX - The x-coordinate of the background rectangle's starting position.
 * @param {number} bgY - The y-coordinate of the background rectangle's starting position.
 * @param {number} bgWidth - The width of the background rectangle.
 * @param {number} bgHeight - The height of the background rectangle.
 */
function writeBackCoverText(
  page: PDFPage,
  font: PDFFont,
  bgX: number,
  bgY: number,
  bgWidth: number,
  bgHeight: number
) {
  // Text settings
  const fontSize = 16
  const headerFontSize = 24
  const copyrightFontSize = 9
  const lineHeight = 22
  const textMarginTopY = 20
  const textMarginX = 20

  // Calculate the starting Y position at the top of the rectangle
  const textX = bgX + textMarginX // Small padding from the left. X-axis grows towards the right of the page.
  const headerTextYStart = bgY + bgHeight - lineHeight - textMarginTopY // Start at the top of the rectangle. Y-axis grows towards top of page.

  // Set the starting point of text, slightly rto the ight of the rectangle's left edge.
  const textYStart = headerTextYStart - 2 * textMarginTopY

  const headerText = "Ett unikt målaräventyr"
  const text =
    "Det här är ingen vanlig målarbok. Den skapades i ett enda exemplar för att glädja en speciell person.\n \nHos STAFFLI blir varje bok personlig och besjälad med karaktärer och miljöer formade enligt mottagarens tycke och smak.\n \nVill du också skapa en magisk målarbok till dig själv eller någon annan? Besök www.STAFFLI.se och låt fantasin flöda!"

  page.drawText(headerText, {
    x: textX,
    y: headerTextYStart,
    size: headerFontSize,
    font,
    color: rgb(0, 0, 0)
  })

  page.drawText(text, {
    x: textX,
    y: textYStart,
    size: fontSize,
    font,
    color: rgb(0, 0, 0),
    maxWidth: bgWidth - textMarginX,
    wordBreaks: [" "]
  })

  // Add copyright notice text
  const copyrightText = "© 2025 STAFFLI. Alla rättigheter reserverade."
  const copyrightTextY = bgY + 15

  page.drawText(copyrightText, {
    x: textX,
    y: copyrightTextY,
    size: copyrightFontSize,
    font,
    color: rgb(0, 0, 0)
  })
}

/**
 * Fits text within a fixed width by adjusting font size if necessary, ensuring it remains on a single line without truncation.
 * Optionally centers the text within the allotted space.
 *
 * @param {PDFPage} page - The PDF page to draw on.
 * @param {string} text - The text to draw.
 * @param {number} x - The x-coordinate for the text.
 * @param {number} y - The y-coordinate for the text.
 * @param {number} maxWidth - The maximum width the text can occupy.
 * @param {PDFFont} font - The font to use for the text.
 * @param {number} initialFontSize - The starting font size to use.
 * @param {boolean} [center=true] - Whether to center the text within the allotted space.
 */
async function drawFittedText(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: PDFFont,
  initialFontSize: number,
  center: boolean = true
): Promise<void> {
  let fontSize = initialFontSize
  let textWidth = font.widthOfTextAtSize(text, fontSize)

  // Reduce font size until text fits within maxWidth
  while (textWidth > maxWidth && fontSize > 6) {
    fontSize -= 1
    textWidth = font.widthOfTextAtSize(text, fontSize)
  }

  // Adjust x-coordinate for centering
  let adjustedX = center ? x + (maxWidth - textWidth) / 2 : x

  // Draw the text on the page
  page.drawText(text, {
    x: adjustedX,
    y,
    size: fontSize,
    font,
    color: rgb(0, 0, 0)
  })
}

// loadPdfTemplate(
//   "https://storage.googleapis.com/coloring-book/templates/textbook_pb_s200_s_bw_cover.pdf",
//   "https://storage.googleapis.com/coloring-book/templates"
// )