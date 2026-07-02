// src/lib/auth-helpers.ts
// Server-side auth helper — verify Firebase ID token from Authorization header
import { adminAuth } from "./firebase-admin";
import { DecodedIdToken } from "firebase-admin/auth";

/**
 * Extract and verify the Firebase ID token from a request's Authorization header.
 * Throws if token is missing or invalid.
 */
export async function verifyAuthToken(
  request: Request
): Promise<DecodedIdToken> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Missing or malformed Authorization header");
  }
  const token = authHeader.slice(7);
  const decoded = await adminAuth.verifyIdToken(token);
  return decoded;
}

/**
 * Get the Firebase ID token from the client auth object.
 * Call this from client components before making authenticated API requests.
 */
export function getAuthHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}
