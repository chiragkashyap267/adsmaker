"use client";
// src/hooks/useAuth.ts
// Firebase auth state hook — provides user, loading state, and sign-out
import { useState, useEffect } from "react";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      // Sync session cookie for middleware
      if (firebaseUser) {
        document.cookie = `adsmaker_session=1; path=/; max-age=86400; SameSite=Lax`;
      } else {
        document.cookie = `adsmaker_session=; path=/; max-age=0`;
      }
    });
    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
    document.cookie = `adsmaker_session=; path=/; max-age=0`;
    window.location.href = "/login";
  };

  return { user, loading, logout };
}
