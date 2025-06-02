import { logger, task } from "@trigger.dev/sdk/v3"

import { database } from "../db"
import { Environment } from "../env"
import { generateImageTask } from "./generate-image-task"
import { generatePdfTask } from "./generate-pdfs-task"
import { OrdersService } from "../services/ordersService"
import { generateText, generateTextArray } from "../services/openai-service"
import { DataIntegrityError } from "../errors/DataIntegrityError"

/**
 * Task to trigger regeneration for any images for a given order and then regenerate PDFs.
 *
 * This task loops through all images for all orderlines in an order and triggers the `generateImageTask` for
 * any images that either haven't been generated yet or were previously rejected.
 * When all images for all orderlines in the order are finished, the task finishes and on success triggers the
 * generatePdfs task to generate the final PDFs for the order.
 *
 * @param payload - The input object containing all necessary data to trigger asset regeneration.
 * @param payload.env - The environment configuration, including database and GCP bucket credentials.
 * @param payload.orderId - The ID of the order for which to trigger regeneration.
 * @param payload.regeneratePdfs - Whether to regenerate the PDFs for the order.
 * @param payload.regeneratePrompts - Whether to regenerate the image prompts for each order line.
 * @param payload.regenerateImages - Whether to regenerate the images for each order line.
 * @param payload.ignoreReviewStatus - If true, regenerate images regardless of their current review status.
 *
 * @throws DataIntegrityError if no suitable order is found in the database.
 *
 * @remarks
 * If all images for all orderlines for the order already exist and are not marked as rejected,
 * no new image generation is triggered.
 */
export const regenerateOrderAssetsTask = task({
  id: "regenerate-order-assets",
  retry: {
    maxAttempts: 3,
    factor: 1.8,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (
    payload: {
      env: Environment
      orderId: string
      regeneratePdfs: boolean
      regeneratePrompts: boolean
      regenerateImages: boolean
      ignoreReviewStatus: boolean
    }
  ) => {
    const { env, orderId, regeneratePdfs, regeneratePrompts, regenerateImages, ignoreReviewStatus } = payload 
    const db = database(env.DATABASE_URL)
    const orderService = new OrdersService(db)
    const enhancedOrder = await orderService.getOrder(orderId)
    const lines = enhancedOrder.lines

    if (!lines || lines.length === 0) {
      throw new DataIntegrityError("MISSING_ORDER_LINES", `No order lines found for order ${orderId}`, 404);
    }

    for (const line of lines) {
      
      if (regeneratePrompts) {
        logger.log(`Regenerating all prompts for order line ${line.orderLines.id} in order ${orderId}`);
        
        const frontCoverPromptSpec = `Create a prompt for an image fulfilling these preferences: ${line.preference.prompt}. Get everything in one image. Keep the language simple and practical, avoid being abstract or poetic. This should be the last sentence of the prompt: "Use bold and playful colors that really pop!"`
        const backCoverPromptSpec = `Create a prompt for an image fulfilling these preferences: ${line.preference.prompt}, except exclude all characters and only include tracks or traces of them, when reasonable. Get everything else in one image. Keep the language simple and practical, avoid being abstract or poetic. This should be the last sentence of the prompt: "Use bold and playful colors that really pop!"`
        const frontCoverPrompt = await generateText(env, frontCoverPromptSpec)
        const backCoverPrompt = await generateText(env, backCoverPromptSpec)

        const promptSpec = `Generate ${line.images.length - 2} prompts for images fulfilling these preferences: ${line.orderLines.customerPrompt}. Aim for simplicity and variety, don't be afraid to stretch or tweak the concepts. Keep the language simple and practical, avoid being abstract or poetic. This should be the last sentence of each prompt: "The style is black and white line-art, with no shading, no gray tones, and no solid areas of color or black — only outlines."`
        const prompts = await generateTextArray(env, promptSpec)

        const allPrompts = [backCoverPrompt, frontCoverPrompt, ...prompts]

        await orderService.updateImagePromptsForOrderLine(line.orderLines.id, allPrompts)
      }

      if (regenerateImages) {
        logger.log(`Regenerating images for order line ${line.orderLines.id} in order ${orderId}`);
      
        const imagesToRegenerate = line.images.filter(
          (img) => !img.storageUrl || img.reviewStatus === "rejected" || ignoreReviewStatus
        );
    
        logger.log(`Found ${imagesToRegenerate.length} images without previous storageUrl or with review status 'rejected' (or review status just ignored: ${ignoreReviewStatus}).`);
    
        for (const image of imagesToRegenerate) {
          await generateImageTask.triggerAndWait({
            env,
            index: image.imageIndex,
            orderLineId: image.orderLineId,
            ignoreReviewStatus: ignoreReviewStatus
          });
        }
      }

      logger.log(`Finished regeneration of assets for for order line ${line.orderLines.id} in order ${orderId}`);
    }
  
    if (regeneratePdfs) {
      logger.log(`Triggering PDF generation for order ${orderId}`);
      await generatePdfTask.triggerAndWait({
        env,
        orderId: orderId
      });
    } else {
      logger.log(`Skipping PDF generation for order ${orderId}`);
    }

    logger.log(`Finished regeneration of assets for for order ${orderId}`);

  }})