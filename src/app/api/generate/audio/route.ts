// src/app/api/generate/audio/route.ts
// Converts script to speech using ElevenLabs Flash model, uploads to Cloudflare R2
import { NextRequest } from "next/server";
import { verifyAuthToken } from "@/lib/auth-helpers";
import { uploadToR2 } from "@/lib/r2";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

export const runtime = "nodejs";
export const maxDuration = 60;

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY!;
// Flash model = 50% cheaper than Multilingual, still excellent quality
const ELEVENLABS_MODEL = "eleven_flash_v2_5";

export async function POST(request: NextRequest) {
  try {
    const decoded = await verifyAuthToken(request);
    const userId = decoded.uid;

    const body = await request.json();
    const { script, voiceId, elevenLabsVoiceId, videoDocId } = body;

    if (!script || !elevenLabsVoiceId || !videoDocId) {
      return Response.json(
        { error: "script, elevenLabsVoiceId, and videoDocId are required" },
        { status: 400 }
      );
    }

    // Update Firestore status
    await adminDb.collection("videos").doc(videoDocId).update({
      status: "generating_audio",
      updatedAt: FieldValue.serverTimestamp(),
    });

    // Call ElevenLabs TTS API
    const ttsResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${elevenLabsVoiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: script,
          model_id: ELEVENLABS_MODEL,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.8,
            style: 0.3,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!ttsResponse.ok) {
      const errText = await ttsResponse.text();
      throw new Error(`ElevenLabs error: ${ttsResponse.status} ${errText}`);
    }

    const audioBuffer = Buffer.from(await ttsResponse.arrayBuffer());
    const r2Key = `${userId}/${videoDocId}/audio.mp3`;
    const audioUrl = await uploadToR2(audioBuffer, r2Key, "audio/mpeg");

    // Save audio URL to Firestore
    await adminDb.collection("videos").doc(videoDocId).update({
      audioUrl,
      voiceId,
      status: "audio_ready",
      updatedAt: FieldValue.serverTimestamp(),
    });

    return Response.json({ audioUrl, videoDocId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/generate/audio] Error:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
