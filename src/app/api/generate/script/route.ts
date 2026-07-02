// src/app/api/generate/script/route.ts
// Generates a 30-second ad script using Google Gemini (free tier)
// Rotates through up to 11 API keys automatically to avoid rate limits
import { NextRequest } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { verifyAuthToken } from "@/lib/auth-helpers";

export const runtime = "nodejs";
export const maxDuration = 30;

// Collect all available Gemini keys from env
function getGeminiKeys(): string[] {
  const keys: string[] = [];
  for (let i = 1; i <= 11; i++) {
    const key = process.env[`GEMINI_API_KEY_${i}`];
    if (key && key.trim()) keys.push(key.trim());
  }
  // Also support single GEMINI_API_KEY for backwards compat
  const single = process.env.GEMINI_API_KEY;
  if (single && single.trim() && !keys.includes(single.trim())) {
    keys.push(single.trim());
  }
  return keys;
}

// Pick a random key from the pool on each request
function getRandomKey(): string {
  const keys = getGeminiKeys();
  if (keys.length === 0) throw new Error("No Gemini API keys configured");
  return keys[Math.floor(Math.random() * keys.length)];
}

const SYSTEM_PROMPT = `You are an expert direct-response copywriter who specializes in creating highly converting 30-second video ad scripts for social media.

Your scripts must:
- Hook the viewer in the first 3 seconds with a bold opening statement or question
- Clearly identify the pain point or desire
- Present the product as the solution with 2-3 specific benefits
- Include a clear, urgent call-to-action
- Be exactly 75-90 words (ideal for a 30-second delivery at natural speaking pace)
- Use conversational, punchy language — no corporate jargon
- Be formatted as a single paragraph of flowing speech (no stage directions, no brackets)

Return ONLY the script text. No titles, no explanations, no formatting markers.`;

export async function POST(request: NextRequest) {
  try {
    await verifyAuthToken(request);

    const body = await request.json();
    const { productName, productUrl, keyBenefits, tone } = body;

    if (!productName) {
      return Response.json({ error: "productName is required" }, { status: 400 });
    }

    const userPrompt = `
Product Name: ${productName}
${productUrl ? `Product URL: ${productUrl}` : ""}
Key Benefits: ${keyBenefits || "Not specified"}
Tone: ${tone || "Professional and persuasive"}

Write a 30-second video ad script for this product.
`.trim();

    // Try with a random key, fallback to others if rate limited
    const allKeys = getGeminiKeys();
    if (allKeys.length === 0) {
      return Response.json({ error: "No Gemini API keys configured. Add GEMINI_API_KEY_1 to your .env.local" }, { status: 500 });
    }

    // Shuffle keys so each request tries a different one first
    const shuffled = [...allKeys].sort(() => Math.random() - 0.5);
    let lastError = "";

    for (const apiKey of shuffled) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(`${SYSTEM_PROMPT}\n\n${userPrompt}`);
        const script = result.response.text().trim();

        if (!script) continue;

        console.log(`[/api/generate/script] Generated with key ending ...${apiKey.slice(-6)}`);
        return Response.json({ script });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown";
        lastError = msg;
        // If rate limited (429), try next key
        if (msg.includes("429") || msg.includes("quota") || msg.includes("rate")) {
          console.warn(`[/api/generate/script] Key ...${apiKey.slice(-6)} rate limited, trying next`);
          continue;
        }
        // Other errors — throw immediately
        throw err;
      }
    }

    // All keys exhausted
    return Response.json(
      { error: `All ${allKeys.length} Gemini keys are rate limited. Try again in 1 minute. (${lastError})` },
      { status: 429 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/generate/script] Error:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
