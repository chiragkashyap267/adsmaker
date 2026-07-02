"use client";
// src/hooks/useVideoStatus.ts
// Real-time video status listener using Firestore onSnapshot
// This is what makes the dashboard update live without polling
import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface VideoDoc {
  id: string;
  userId: string;
  status: "generating" | "generating_audio" | "audio_ready" | "processing" | "complete" | "failed";
  script: string;
  productName: string;
  audioUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  avatarId: string;
  voiceId: string;
  heygenJobId?: string;
  errorMessage?: string;
  createdAt?: { seconds: number };
  completedAt?: { seconds: number };
}

export function useVideoStatus(videoId: string | null) {
  const [video, setVideo] = useState<VideoDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!videoId) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, "videos", videoId),
      (snapshot) => {
        if (snapshot.exists()) {
          setVideo({ id: snapshot.id, ...snapshot.data() } as VideoDoc);
        } else {
          setError("Video not found");
        }
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [videoId]);

  return { video, loading, error };
}
