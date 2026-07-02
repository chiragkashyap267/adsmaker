// src/app/api/user/register/route.ts
// Called after Firebase Auth signup to create the Firestore user document
import { NextRequest } from "next/server";
import { verifyAuthToken } from "@/lib/auth-helpers";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { INITIAL_CREDITS } from "@/lib/credits";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const decoded = await verifyAuthToken(request);
    const { uid, email, name } = decoded;

    const userRef = adminDb.collection("users").doc(uid);
    const userDoc = await userRef.get();

    // Idempotent — don't overwrite if user already exists
    if (userDoc.exists) {
      return Response.json({ message: "User already exists", credits: userDoc.data()?.credits });
    }

    await userRef.set({
      email: email || "",
      displayName: name || email || "User",
      credits: INITIAL_CREDITS,
      plan: "free",
      totalVideosGenerated: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return Response.json({
      message: "User created",
      credits: INITIAL_CREDITS,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/user/register] Error:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
