import { logger, task } from "@trigger.dev/sdk/v3";
import dayjs from "dayjs";

import { generateImage, generateText, generateTextArray } from "../services/openai-service";
import { Environment } from "../env";
import { GCPStorageClient } from "../clients/google-cloud-storage";
import { BucketService } from "../services/bucketService";

/**
 * Task: Create Instagram post content by generating one or more images and a caption.
 */
export const createInstagramContentTask = task({
  id: "instagram-create-content",
  retry: {
    maxAttempts: 3,
    factor: 1.8,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (
    payload: { env: Environment; subject: string; numberOfImages: number },
    { ctx }
  ) => {
    const { env, subject, numberOfImages } = payload;
    const bucketClient = new GCPStorageClient({
      keyFilename: env.GCP_KEY_FILENAME,
      projectId: env.GCP_PROJECT_ID,
      bucketName: env.GCP_BUCKET_NAME
    });
    const bucketService = new BucketService(bucketClient);

    logger.log("Generating Instagram image prompts for subject:", subject);

    // Optionally translate subject to English for better prompts
    const translatedSubject = await generateText(
      env,
      `Translate the following text to English: ${subject}`
    );

    // Generate prompts for images based on the translated subject
    const promptsSpec = `Generate ${numberOfImages} prompts for images based on: ${translatedSubject}. Aim for simplicity and visual impact suitable for Instagram.`;
    const imagePrompts = await generateTextArray(env, promptsSpec);

    const now = dayjs();
    const day = now.format("YYYY-MM-DD");
    const hour = now.format("HH");
    const images: Array<{ prompt: string; storageUrl: string }> = [];

    for (let i = 0; i < imagePrompts.length; i++) {
      const promptText = imagePrompts[i];
      logger.log(`Generating image ${i + 1} prompt:`, promptText);
      const { base64 } = await generateImage(env, promptText);

      const imageName = `instagram/day/${day}/hour/${hour}/request/${ctx.attempt.id}/image_${i + 1}.png`;
      const storageUrl = await bucketService.saveToBucket(
        base64,
        imageName,
        "image/png"
      );

      images.push({ prompt: promptText, storageUrl });
    }

    // Generate an Instagram caption for the images
    const captionPrompt = `Write an engaging Instagram caption for an Instagram post featuring images described by these prompts: ${imagePrompts.join(
      "; "
    )}. Keep it concise and include relevant hashtags.`;
    const caption = await generateText(env, captionPrompt);

    return { images, caption };
  },
  onSuccess: async (payload, output) => {
    // After generating content, trigger the Instagram posting task
    await instagramPostTask.trigger(
      { env: payload.env, images: output.images, caption: output.caption },
      { queue: { name: "instagram-post" } }
    );
  }
});

// Prevent circular dependency issues by importing after task definition
import { instagramPostTask } from "./instagram-post-task";