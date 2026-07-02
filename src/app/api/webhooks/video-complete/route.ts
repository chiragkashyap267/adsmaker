// src/app/api/webhooks/video-complete/route.ts
// Receives HeyGen webhook when video generation is complete
// Downloads the .mp4, uploads to Cloudflare R2, updates Firestore
// Must respond with 200 quickly to prevent webhook retries
import { NextRequest } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { uploadToR2 } from "@/lib/r2";
import { FieldValue } from "firebase-admin/firestore";

export const runtime = "nodejs";
export const maxDuration = 120; // Need time to download + re-upload video

// HeyGen sends a webhook_token header for verification
const HEYGEN_WEBHOOK_SECRET = process.env.HEYGEN_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("[webhook/video-complete] Received:", JSON.stringify(body));

    // HeyGen webhook payload structure
    // { event_type: "avatar_video.success" | "avatar_video.fail", event_data: {...} }
    const { event_type, event_data } = body;

    if (event_type === "avatar_video.fail") {
      const videoId = event_data?.callback_id;
      if (videoId) {
        await adminDb.collection("videos").doc(videoId).update({
          status: "failed",
          errorMessage: event_data?.msg || "HeyGen generation failed",
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
      return new Response("Acknowledged failure", { status: 200 });
    }

    if (event_type !== "avatar_video.success") {
      // Ignore other event types
      return new Response("Ignored", { status: 200 });
    }

    const videoId = event_data?.callback_id;
    const videoUrl = event_data?.url; // HeyGen's temporary CDN URL

    if (!videoId || !videoUrl) {
      console.error("[webhook] Missing videoId or videoUrl", event_data);
      return new Response("Missing data", { status: 400 });
    }

    // Look up the Firestore doc to get userId
    const videoDoc = await adminDb.collection("videos").doc(videoId).get();
    if (!videoDoc.exists) {
      console.error("[webhook] Video doc not found:", videoId);
      return new Response("Not found", { status: 404 });
    }

    const { userId } = videoDoc.data()!;

    // Update status to "processing" immediately (user sees this in real-time)
    await adminDb.collection("videos").doc(videoId).update({
      status: "processing",
      updatedAt: FieldValue.serverTimestamp(),
    });

    // Download the video from HeyGen's CDN
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.status}`);
    }
    const videoBuffer = Buffer.from(await videoResponse.arrayBuffer());

    // Upload to Cloudflare R2 (permanent storage, zero egress fees)
    const r2Key = `${userId}/${videoId}/video.mp4`;
    const permanentVideoUrl = await uploadToR2(videoBuffer, r2Key, "video/mp4");

    // Generate a thumbnail from the video URL (use HeyGen's thumbnail if available)
    const thumbnailUrl = event_data?.thumbnail_url || null;

    // Update Firestore with final video URL
    await adminDb.collection("videos").doc(videoId).update({
      status: "complete",
      videoUrl: permanentVideoUrl,
      thumbnailUrl,
      heygenOriginalUrl: videoUrl,
      completedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    console.log(`[webhook] Video ${videoId} complete → ${permanentVideoUrl}`);
    return new Response("Success", { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[webhook/video-complete] Error:", message);
    // Still return 200 to prevent HeyGen from retrying if it was a downstream issue
    return new Response(`Error: ${message}`, { status: 200 });
  }
}
