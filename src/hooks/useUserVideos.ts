"use client";
// src/hooks/useUserVideos.ts
// Fetches all videos for the current user, sorted by newest first
import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { VideoDoc } from "./useVideoStatus";

export function useUserVideos(userId: string | null) {
  const [videos, setVideos] = useState<VideoDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "videos"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as VideoDoc[];
      setVideos(docs);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  return { videos, loading };
}
