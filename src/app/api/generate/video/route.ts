// src/app/api/generate/video/route.ts
// Fires HeyGen video generation job (fire-and-forget) — does NOT wait for completion
// Completion is handled by the webhook at /api/webhooks/video-complete
// This route returns in ~300ms — well within Vercel's timeout limits
import { NextRequest } from "next/server";
import { verifyAuthToken } from "@/lib/auth-helpers";
import { checkAndDeductCredit, refundCredit } from "@/lib/credits";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAvatarById } from "@/lib/avatars";
import { getVoiceById } from "@/lib/voices";

export const runtime = "nodejs";
export const maxDuration = 30;

const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY!;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL!;

export async function POST(request: NextRequest) {
  let userId = "";
  let videoDocId = "";
  let creditDeducted = false;

  try {
    const decoded = await verifyAuthToken(request);
    userId = decoded.uid;

    const body = await request.json();
    const {
      audioUrl,
      avatarId,
      voiceId,
      script,
      productName,
    } = body;

    if (!audioUrl || !avatarId) {
      return Response.json(
        { error: "audioUrl and avatarId are required" },
        { status: 400 }
      );
    }

    const avatar = getAvatarById(avatarId);
    if (!avatar) {
      return Response.json({ error: "Invalid avatarId" }, { status: 400 });
    }

    // 1️⃣ Deduct 1 credit atomically — fail fast if insufficient
    const creditOk = await checkAndDeductCredit(userId);
    if (!creditOk) {
      return Response.json(
        { error: "Insufficient credits. Please purchase more to continue." },
        { status: 402 }
      );
    }
    creditDeducted = true;

    // 2️⃣ Create Firestore video document with status "generating"
    const videoRef = adminDb.collection("videos").doc();
    videoDocId = videoRef.id;

    await videoRef.set({
      userId,
      status: "generating",
      script: script || "",
      productName: productName || "",
      audioUrl,
      avatarId,
      voiceId: voiceId || "",
      videoUrl: null,
      thumbnailUrl: null,
      heygenJobId: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    // 3️⃣ Fire HeyGen API request (Avatar III model — cheapest PAYG option)
    // We pass our webhook URL so HeyGen calls us when done
    const webhookUrl = `${APP_URL}/api/webhooks/video-complete`;

    const heygenPayload = {
      video_inputs: [
        {
          character: {
            type: "avatar",
            avatar_id: avatar.heygenAvatarId,
            avatar_style: "normal",
          },
          voice: {
            type: "audio",
            audio_url: audioUrl,
          },
          background: {
            type: "color",
            value: "#0d1220",
          },
        },
      ],
      dimension: { width: 1080, height: 1920 }, // 9:16 for social ads
      callback_id: videoDocId, // We use this to match webhook to our doc
      webhook_url: webhookUrl,
    };

    const heygenResponse = await fetch("https://api.heygen.com/v2/video/generate", {
      method: "POST",
      headers: {
        "X-Api-Key": HEYGEN_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(heygenPayload),
    });

    if (!heygenResponse.ok) {
      const errText = await heygenResponse.text();
      throw new Error(`HeyGen error: ${heygenResponse.status} ${errText}`);
    }

    const heygenData = await heygenResponse.json();
    const heygenJobId = heygenData?.data?.video_id;

    // 4️⃣ Save the HeyGen job ID to Firestore so we can look it up in the webhook
    await videoRef.update({
      heygenJobId,
      updatedAt: FieldValue.serverTimestamp(),
    });

    // 5️⃣ Return immediately — UI will poll via Firestore onSnapshot
    return Response.json({
      success: true,
      videoId: videoDocId,
      status: "generating",
      message: "Video generation started. This takes 1-3 minutes.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/generate/video] Error:", message);

    // Refund credit if deducted but job failed to start
    if (creditDeducted && userId) {
      await refundCredit(userId).catch((e) =>
        console.error("Credit refund failed:", e)
      );
    }

    // Mark video as failed if doc was created
    if (videoDocId) {
      await adminDb.collection("videos").doc(videoDocId).update({
        status: "failed",
        errorMessage: message,
        updatedAt: FieldValue.serverTimestamp(),
      }).catch(() => {});
    }

    return Response.json({ error: message }, { status: 500 });
  }
}
