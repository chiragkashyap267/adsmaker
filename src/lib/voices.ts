// src/lib/voices.ts
// ElevenLabs voice library — curated selection for ad generation
// Using Flash model (50% cheaper, still excellent quality)

export interface Voice {
  id: string;
  name: string;
  description: string;
  elevenLabsVoiceId: string;
  gender: "male" | "female";
  accent: string;
  style: string;
  previewUrl?: string;
}

export const STOCK_VOICES: Voice[] = [
  {
    id: "voice_rachel",
    name: "Rachel",
    description: "Clear, professional, American",
    elevenLabsVoiceId: "21m00Tcm4TlvDq8ikWAM",
    gender: "female",
    accent: "American",
    style: "Professional",
  },
  {
    id: "voice_adam",
    name: "Adam",
    description: "Deep, authoritative, American",
    elevenLabsVoiceId: "pNInz6obpgDQGcFmaJgB",
    gender: "male",
    accent: "American",
    style: "Authoritative",
  },
  {
    id: "voice_bella",
    name: "Bella",
    description: "Warm, friendly, British",
    elevenLabsVoiceId: "EXAVITQu4vr4xnSDxMaL",
    gender: "female",
    accent: "British",
    style: "Warm",
  },
  {
    id: "voice_josh",
    name: "Josh",
    description: "Young, energetic, American",
    elevenLabsVoiceId: "TxGEqnHWrfWFTfGW9XjX",
    gender: "male",
    accent: "American",
    style: "Energetic",
  },
  {
    id: "voice_elli",
    name: "Elli",
    description: "Conversational, relatable",
    elevenLabsVoiceId: "MF3mGyEYCl7XYWbV9V6O",
    gender: "female",
    accent: "American",
    style: "Conversational",
  },
  {
    id: "voice_sam",
    name: "Sam",
    description: "Calm, trustworthy, neutral",
    elevenLabsVoiceId: "yoZ06aMxZJJ28mfd3POQ",
    gender: "male",
    accent: "American",
    style: "Calm",
  },
];

export function getVoiceById(id: string): Voice | undefined {
  return STOCK_VOICES.find((v) => v.id === id);
}
