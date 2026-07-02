"use client";
// src/app/dashboard/page.tsx — Main dashboard with video grid
import { useAuth } from "@/hooks/useAuth";
import { useUserVideos } from "@/hooks/useUserVideos";
import { VideoCard } from "@/components/VideoCard";
import Link from "next/link";
import { PlusCircle, Film, Zap, TrendingUp, Clock } from "lucide-react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useState, useEffect } from "react";

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <div className="glass-card" style={{ padding: "24px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
      <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(108,99,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-light)", flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{label}</p>
        <p style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1.2 }}>{value}</p>
        {sub && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { videos, loading } = useUserVideos(user?.uid || null);
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      if (snap.exists()) setCredits(snap.data().credits ?? 0);
    });
    return unsub;
  }, [user?.uid]);

  const completedVideos = videos.filter((v) => v.status === "complete");
  const generatingVideos = videos.filter((v) => !["complete", "failed"].includes(v.status));

  return (
    <div style={{ padding: "40px 36px", maxWidth: "1100px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "36px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "6px" }}>
            Welcome back{user?.displayName ? `, ${user.displayName.split(" ")[0]}` : ""}! 👋
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            {generatingVideos.length > 0
              ? `${generatingVideos.length} video${generatingVideos.length > 1 ? "s" : ""} generating right now...`
              : "Your AI video studio, ready to go."}
          </p>
        </div>
        <Link href="/dashboard/create" className="btn-accent">
          <PlusCircle size={16} /> Create new ad
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "40px" }}>
        <StatCard icon={<Zap size={20} fill="var(--gold)" color="var(--gold)" />} label="Credits" value={credits ?? "—"} sub="Free tier" />
        <StatCard icon={<Film size={20} />} label="Total Videos" value={videos.length} sub="All time" />
        <StatCard icon={<TrendingUp size={20} />} label="Completed" value={completedVideos.length} sub="Ready to download" />
        {generatingVideos.length > 0 && (
          <StatCard icon={<Clock size={20} />} label="Generating" value={generatingVideos.length} sub="Usually 1–3 min" />
        )}
      </div>

      {/* Video Grid */}
      <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Your Videos</h2>
        {videos.length > 0 && (
          <Link href="/dashboard/videos" style={{ color: "var(--accent-light)", fontSize: "0.85rem", textDecoration: "none", fontWeight: 600 }}>
            View all →
          </Link>
        )}
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ borderRadius: "16px", overflow: "hidden" }}>
              <div className="skeleton" style={{ paddingTop: "56.25%", width: "100%" }} />
              <div style={{ padding: "16px", background: "var(--bg-card)" }}>
                <div className="skeleton" style={{ height: "16px", width: "70%", marginBottom: "8px" }} />
                <div className="skeleton" style={{ height: "12px", width: "40%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        /* Empty state */
        <div style={{ textAlign: "center", padding: "80px 24px" }} className="glass-card">
          <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "rgba(108,99,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
            <Film size={36} color="var(--accent-light)" />
          </div>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px" }}>No videos yet</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "28px", maxWidth: "400px", margin: "0 auto 28px" }}>
            Create your first AI video ad in under 3 minutes. You have {credits} free credits to use.
          </p>
          <Link href="/dashboard/create" className="btn-accent">
            <PlusCircle size={16} /> Create your first ad
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
          {videos.slice(0, 8).map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}

      {/* Credit warning */}
      {credits === 0 && (
        <div style={{ marginTop: "32px", padding: "20px 24px", borderRadius: "14px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", display: "flex", alignItems: "center", gap: "16px" }}>
          <Zap size={20} color="var(--warning)" />
          <div>
            <p style={{ fontWeight: 700, color: "var(--warning)", marginBottom: "2px" }}>Out of credits</p>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              You&apos;ve used all your free credits. Paid plans coming soon — check back shortly.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
