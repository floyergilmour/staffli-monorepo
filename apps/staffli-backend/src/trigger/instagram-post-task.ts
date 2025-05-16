import { logger, task } from "@trigger.dev/sdk/v3";
import { Environment } from "../env";
import { TriggerError } from "../errors/TriggerError";

/**
 * Task: Post images with caption to Instagram via Graph API.
 */
export const instagramPostTask = task({
  id: "instagram-post",
  retry: {
    maxAttempts: 3,
    factor: 1.8,
    minTimeoutInMs: 15_000,
    maxTimeoutInMs: 30_000,
    randomize: true
  },
  run: async (
    payload: {
      env: Environment;
      images: Array<{ storageUrl: string }>;
      caption: string;
    }
  ) => {
    const { env, images, caption } = payload;
    const accessToken = env.INSTAGRAM_ACCESS_TOKEN;
    const igUserId = env.INSTAGRAM_USER_ID;

    try {
      let creationId: string;

      if (images.length === 1) {
        // Single image post
        const mediaParams = new URLSearchParams({
          image_url: images[0].storageUrl,
          caption,
          access_token: accessToken
        });
        const mediaRes = await fetch(
          `https://graph.facebook.com/v17.0/${igUserId}/media?${mediaParams}`,
          { method: "POST" }
        );
        const mediaData = await mediaRes.json();
        if (!mediaRes.ok || !mediaData.id) {
          throw new Error(
            mediaData.error?.message || "Failed to create Instagram media"
          );
        }
        creationId = mediaData.id;
      } else {
        // Carousel post: create each child media first
        const childIds: string[] = [];
        for (const img of images) {
          const childParams = new URLSearchParams({
            image_url: img.storageUrl,
            is_carousel_item: "true",
            access_token: accessToken
          });
          const childRes = await fetch(
            `https://graph.facebook.com/v17.0/${igUserId}/media?${childParams}`,
            { method: "POST" }
          );
          const childData = await childRes.json();
          if (!childRes.ok || !childData.id) {
            throw new Error(
              childData.error?.message || "Failed to create carousel child media"
            );
          }
          childIds.push(childData.id);
        }

        const carouselParams = new URLSearchParams({
          media_type: "CAROUSEL",
          children: childIds.join(","),
          caption,
          access_token: accessToken
        });
        const carouselRes = await fetch(
          `https://graph.facebook.com/v17.0/${igUserId}/media?${carouselParams}`,
          { method: "POST" }
        );
        const carouselData = await carouselRes.json();
        if (!carouselRes.ok || !carouselData.id) {
          throw new Error(
            carouselData.error?.message || "Failed to create carousel media"
          );
        }
        creationId = carouselData.id;
      }

      // Publish the media container
      const publishParams = new URLSearchParams({
        creation_id: creationId,
        access_token: accessToken
      });
      const publishRes = await fetch(
        `https://graph.facebook.com/v17.0/${igUserId}/media_publish?${publishParams}`,
        { method: "POST" }
      );
      const publishData = await publishRes.json();
      if (!publishRes.ok || !publishData.id) {
        throw new Error(
          publishData.error?.message || "Failed to publish Instagram media"
        );
      }

      logger.log("Instagram post published with id:", publishData.id);
      return { postId: publishData.id };
    } catch (err: any) {
      logger.error("Instagram posting failed:", err);
      throw new TriggerError(
        "InstagramPostError",
        err.message || "Instagram post failed",
        500
      );
    }
  }
});