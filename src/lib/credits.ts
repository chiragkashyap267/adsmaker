// src/lib/credits.ts
// Credit system — atomic Firestore transactions to prevent race conditions
import { adminDb } from "./firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

export const INITIAL_CREDITS = 3; // Free credits for new users

/**
 * Check if user has credits and atomically deduct 1.
 * Returns true if deduction was successful, false if insufficient credits.
 */
export async function checkAndDeductCredit(userId: string): Promise<boolean> {
  const userRef = adminDb.collection("users").doc(userId);

  try {
    const result = await adminDb.runTransaction(async (tx) => {
      const userDoc = await tx.get(userRef);
      if (!userDoc.exists) {
        throw new Error("User not found");
      }
      const credits = userDoc.data()?.credits ?? 0;
      if (credits <= 0) {
        return false; // Not enough credits
      }
      tx.update(userRef, { credits: FieldValue.increment(-1) });
      return true;
    });
    return result;
  } catch (err) {
    console.error("[credits] Transaction failed:", err);
    return false;
  }
}

/**
 * Add credits to a user (called from payment webhook).
 */
export async function addCredits(
  userId: string,
  amount: number
): Promise<void> {
  const userRef = adminDb.collection("users").doc(userId);
  await userRef.update({ credits: FieldValue.increment(amount) });
}

/**
 * Refund 1 credit if video generation fails after deduction.
 */
export async function refundCredit(userId: string): Promise<void> {
  const userRef = adminDb.collection("users").doc(userId);
  await userRef.update({ credits: FieldValue.increment(1) });
}

/**
 * Get current credit balance for a user.
 */
export async function getCreditBalance(userId: string): Promise<number> {
  const userDoc = await adminDb.collection("users").doc(userId).get();
  return userDoc.data()?.credits ?? 0;
}
