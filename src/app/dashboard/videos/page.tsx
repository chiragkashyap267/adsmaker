"use client";
// src/app/dashboard/videos/page.tsx — All user videos
import { useAuth } from "@/hooks/useAuth";
import { useUserVideos } from "@/hooks/useUserVideos";
import { VideoCard } from "@/components/VideoCard";
import Link from "next/link";
import { Film, PlusCircle } from "lucide-react";

export default function AllVideosPage() {
  const { user } = useAuth();
  const { videos, loading } = useUserVideos(user?.uid || null);

  return (
    <div style={{ padding: "40px 36px", maxWidth: "1100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800 }}>My Videos</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
            {videos.length} video{videos.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Link href="/dashboard/create" className="btn-accent">
          <PlusCircle size={15} /> New Ad
        </Link>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ borderRadius: "16px", overflow: "hidden" }}>
              <div className="skeleton" style={{ paddingTop: "56.25%" }} />
              <div style={{ padding: "16px", background: "var(--bg-card)" }}>
                <div className="skeleton" style={{ height: "16px", width: "70%", marginBottom: "8px" }} />
                <div className="skeleton" style={{ height: "12px", width: "40%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px" }} className="glass-card">
          <Film size={40} color="var(--accent-light)" style={{ margin: "0 auto 20px" }} />
          <h3 style={{ marginBottom: "8px" }}>No videos yet</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
            Create your first AI video ad to get started.
          </p>
          <Link href="/dashboard/create" className="btn-accent">
            <PlusCircle size={15} /> Create your first ad
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
