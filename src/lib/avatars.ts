// src/lib/avatars.ts
// Pre-loaded stock avatar library
// Images are stored in /public/avatars/ — no user uploads needed for MVP

export interface Avatar {
  id: string;
  name: string;
  description: string;
  imageUrl: string;       // local /public path for thumbnail
  heygenAvatarId: string; // HeyGen's internal avatar ID
  gender: "male" | "female" | "neutral";
  style: string;
  previewVideoUrl?: string;
}

export const STOCK_AVATARS: Avatar[] = [
  {
    id: "avatar_aria",
    name: "Aria",
    description: "Professional & confident",
    imageUrl: "/avatars/aria.jpg",
    heygenAvatarId: "Angela-inblackskirt-20220820",
    gender: "female",
    style: "Professional",
  },
  {
    id: "avatar_marcus",
    name: "Marcus",
    description: "Friendly & trustworthy",
    imageUrl: "/avatars/marcus.jpg",
    heygenAvatarId: "josh_lite3_20230714",
    gender: "male",
    style: "Casual",
  },
  {
    id: "avatar_sofia",
    name: "Sofia",
    description: "Energetic & persuasive",
    imageUrl: "/avatars/sofia.jpg",
    heygenAvatarId: "Anna_public_3_20240108",
    gender: "female",
    style: "Energetic",
  },
  {
    id: "avatar_james",
    name: "James",
    description: "Corporate & authoritative",
    imageUrl: "/avatars/james.jpg",
    heygenAvatarId: "Eric_public_pro2_20230608",
    gender: "male",
    style: "Professional",
  },
  {
    id: "avatar_priya",
    name: "Priya",
    description: "Warm & approachable",
    imageUrl: "/avatars/priya.jpg",
    heygenAvatarId: "Daisy-inskirt-20220818",
    gender: "female",
    style: "Warm",
  },
  {
    id: "avatar_alex",
    name: "Alex",
    description: "Modern & dynamic",
    imageUrl: "/avatars/alex.jpg",
    heygenAvatarId: "Tyler-incasualsuit-20220721",
    gender: "neutral",
    style: "Modern",
  },
];

export function getAvatarById(id: string): Avatar | undefined {
  return STOCK_AVATARS.find((a) => a.id === id);
}
