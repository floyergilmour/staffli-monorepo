from datetime import datetime
import os
import subprocess

from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics

# PDF generation logic below

mmToPoints = 72 / 25.4

def mm_to_points(mm):
    return mm * 72 / 25.4

def draw_image(c, image_path, x_mm, y_mm, width_mm, height_mm):
    image = ImageReader(image_path)
    c.drawImage(
        image,
        mm_to_points(x_mm),
        mm_to_points(y_mm),
        width=mm_to_points(width_mm),
        height=mm_to_points(height_mm),
        preserveAspectRatio=False,
        mask='auto'
    )

def draw_fitted_text(c, text, font_name, x_mm, y_mm, max_width_mm, initial_font_size, centered=True):
    """
    Draws text onto a PDF canvas, adjusting the font size downward if necessary to ensure it fits within a specified width.

    Parameters:
        c (canvas.Canvas): 
            The ReportLab canvas object to draw on.
        text (str): 
            The text string to draw on the canvas.
        font_name (str): 
            The name of the registered font to use.
        x_mm (float): 
            The x-coordinate position in millimeters where the text starts.
        y_mm (float): 
            The y-coordinate position in millimeters where the text baseline will be placed.
        max_width_mm (float): 
            The maximum allowable width in millimeters that the text can occupy.
        initial_font_size (int): 
            The initial font size to attempt when drawing the text. If the text exceeds `max_width_mm`, this font size will be reduced incrementally.
        centered (bool, optional): 
            Whether the text should be horizontally centered within the specified maximum width. Defaults to True.

    Returns:
        None

    Example usage:
        draw_fitted_text(canvas, "Hello World", "Helvetica", 10, 50, 100, 24, centered=False)
    """
    font_size = initial_font_size
    text_width = pdfmetrics.stringWidth(text, font_name, font_size)
    max_width_pt = mm_to_points(max_width_mm)

    while text_width > max_width_pt and font_size > 6:
        font_size -= 1
        text_width = pdfmetrics.stringWidth(text, font_name, font_size)

    x_pt = mm_to_points(x_mm)
    if centered:
        x_pt += (max_width_pt - text_width) / 2

    c.setFont(font_name, font_size)
    c.drawString(x_pt, mm_to_points(y_mm), text)

def generate_cover_pdf(front_cover_path, back_cover_path, font_path, text_bg_path, logo_path, recipient_name, output_pdf):
    docWidth, docHeight = 408.6, 206  # Adjust as per your dimensions
    c = canvas.Canvas(output_pdf, pagesize=(mm_to_points(docWidth), mm_to_points(docHeight)))

    pdfmetrics.registerFont(TTFont('custom-regular', font_path, subfontIndex=0))
    pdfmetrics.registerFont(TTFont('custom-bold', font_path, subfontIndex=1))

    spineWidth = mm_to_points(2.2)
    
    # Not using bleeds at all, would rather fill the pages completely with the pictures.
    bleed = mm_to_points(0)

    pageWidth = (docWidth - spineWidth) / 2

    # Back cover
    draw_image(
        c,
        back_cover_path,
        bleed,
        bleed,
        pageWidth - 2 * bleed,
        docHeight - 2 * bleed
    )

    # Front cover
    draw_image(
        c,
        front_cover_path,
        pageWidth + spineWidth + bleed,
        bleed,
        pageWidth - 2 * bleed,
        docHeight - 2 * bleed
    )

    # Create a rectangle as the background for text on the back cover.
    # Calculate the rectangle's width and height.
    textBgWidth = pageWidth * 0.6 - 2 * bleed
    textBgHeight = docHeight * (2 / 3)

    # Calculate lower-center position on the front cover (right half).
    bgLWidth = pageWidth * 0.75 - (2 * bleed)
    bgLHeight = docHeight * (1 / 5)
    bgLX = spineWidth + (pageWidth - bgLWidth) / 2
    bgLY = (docHeight - bgLHeight) / 25
    
    draw_image(c,
               text_bg_path,
               bgLX + pageWidth,
               bgLY,
               bgLWidth,
               bgLHeight
            )

    fontSize = 18
    headerFontSize = 42
    lineHeight = 22
    textMarginTopY = 10
    textMarginX = 20

    # Calculate the starting Y position at the top of the rectangle
    textXstart = bgLX + textMarginX + pageWidth # Small padding from the left. X-axis grows towards the right of the page.
    textYStart = 13 * mmToPoints # Start at the top of the rectangle. Y-axis grows towards top of page.

    # Set the starting point of text, slightly to the right of the rectangle's left edge.
    headerTextYStart = textYStart - 7.5 * mmToPoints

    # Keep whitespace in the string so that the Staffli-logo can fit between the words.
    text = "En målarbok av                  "
    headerText = recipient_name
    
    draw_fitted_text(c, headerText, "custom-bold", textXstart, headerTextYStart, bgLWidth - 2 * textMarginX, headerFontSize)
    draw_fitted_text(c, text, "custom-regular", textXstart, textYStart, bgLWidth - 2 * textMarginX, fontSize)

    logoWidth = textBgWidth / 4
    logoX = textXstart + 20.5 * mmToPoints
    logoY = textYStart - 2.5 * mmToPoints

    draw_image(c,
            logo_path,
            logoX,
            logoY,
            logoWidth,
            logoWidth / 1.83
        )

    # Text background rectangle (back)
    bgX = bleed + (pageWidth - textBgWidth) / 2
    bgY = (docHeight - textBgHeight) / 2
    
    draw_image(
        c,
        text_bg_path,
        bgX,
        bgY,
        textBgWidth,
        textBgHeight
    )

    # Text settings
    lineHeight = 22
    textMarginTopY = 20
    textMarginX = 13

    # Set the starting point of text, slightly to the right of the rectangle's left edge.
    textXstart = bgX + textMarginX # Small padding from the left. X-axis grows towards the right of the page.
    headerTextYStart = bgY + textBgHeight - lineHeight - textMarginTopY

    # Calculate the starting Y position at the top of the rectangle
    textYStart = headerTextYStart - 2 * textMarginTopY

    headerFontSize = 24
    headerText = "Ett unikt målaräventyr"
    draw_fitted_text(
        c,
        headerText,
        "custom-bold",
        textXstart,
        55 * mmToPoints,
        textBgHeight,
        headerFontSize,
        False
    )

    text = """Det här är ingen vanlig målarbok.
    
    Bilderna skapades på beställning och
    boken trycktes sedan i ett enda
    exemplar.
    
    Den är unik.
    
    Hos Staffli blir varje bok personlig och
    besjälad med karaktärer och miljöer
    sprungna ur beställarens fantasi.
    
    Om du också vill skapa något magiskt till
    dig själv eller någon du tycker om -
    besök www.staffli.se!"""
    fontSize = 16
    t = c.beginText(textXstart + 28 * mmToPoints, 145 * mmToPoints)
    t.setFont("custom-regular", fontSize)
    t.textLines(text)
    c.drawText(t)

    copyrightFontSize = 9
    copyrightText = f"© {datetime.now().year} Staffli. Alla rättigheter reserverade."
    draw_fitted_text(
        c,
        copyrightText,
        "custom-regular",
        textXstart - 3 * mmToPoints,
        bgY + 2 * mmToPoints,
        textBgWidth,
        copyrightFontSize,
        False
    )

    c.save()

def convert_to_pdfx4_rgb(input_pdf, output_pdf, icc_profile):
    subprocess.run([
        'gs',
        '-dPDFX',
        '-dBATCH',
        '-dNOPAUSE',
        '-sDEVICE=pdfwrite',
        '-sColorConversionStrategy=RGB',
        '-sProcessColorModel=DeviceRGB',
        '-dPDFSETTINGS=/prepress',
        f'-sOutputIntentProfile={icc_profile}',
        f'-sOutputFile={output_pdf}',
        input_pdf
    ], check=True)


if __name__ == "__main__":
    assets_directory = "assets"

    generate_cover_pdf(
        front_cover_path=os.path.join(assets_directory, "front_cover.png"),
        back_cover_path=os.path.join(assets_directory, "back_cover.png"),
        font_path=os.path.join(assets_directory, "Chalkboard.ttc"),
        text_bg_path=os.path.join(assets_directory, "cover-text-background.png"),
        logo_path=os.path.join(assets_directory, "staffli-logo-text.png"),
        recipient_name="Valter & Stella",
        output_pdf=os.path.join(assets_directory, "cover_local.pdf")
    )

    convert_to_pdfx4_rgb(
        input_pdf=os.path.join(assets_directory, "cover_local.pdf"),
        output_pdf=os.path.join(assets_directory, "cover_local_pdfx4.pdf"),
        icc_profile=os.path.join(assets_directory, "AdobeRGB1998.icc")
    )