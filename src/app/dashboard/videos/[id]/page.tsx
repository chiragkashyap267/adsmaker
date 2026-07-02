"use client";
// src/app/dashboard/videos/[id]/page.tsx — Video detail page with real-time status
import { use } from "react";
import { useVideoStatus } from "@/hooks/useVideoStatus";
import { Loader2, CheckCircle, XCircle, Download, ArrowLeft, Share2, Film, Clock } from "lucide-react";
import Link from "next/link";

const STATUS_MESSAGES: Record<string, { title: string; description: string; color: string }> = {
  generating: {
    title: "Writing your script & voice...",
    description: "AI is crafting your ad script and generating the voice narration.",
    color: "var(--warning)",
  },
  generating_audio: {
    title: "Generating voice narration...",
    description: "ElevenLabs is creating a human-like voice for your script.",
    color: "var(--warning)",
  },
  audio_ready: {
    title: "Starting video render...",
    description: "Sending your audio to the avatar engine. Almost there!",
    color: "var(--accent-light)",
  },
  processing: {
    title: "Rendering your video...",
    description: "HeyGen is lip-syncing the avatar to your voice. This takes 1–3 minutes.",
    color: "var(--accent-light)",
  },
  complete: {
    title: "Your video is ready! 🎉",
    description: "Your AI video ad has been generated and is ready to download.",
    color: "var(--success)",
  },
  failed: {
    title: "Generation failed",
    description: "Something went wrong. Your credit has been refunded.",
    color: "var(--danger)",
  },
};

export default function VideoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { video, loading } = useVideoStatus(id);

  if (loading) {
    return (
      <div style={{ padding: "80px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Loader2 size={32} className="animate-spin" color="var(--accent-light)" />
      </div>
    );
  }

  if (!video) {
    return (
      <div style={{ padding: "60px", textAlign: "center" }}>
        <h2 style={{ marginBottom: "12px" }}>Video not found</h2>
        <Link href="/dashboard" className="btn-ghost">← Back to dashboard</Link>
      </div>
    );
  }

  const statusInfo = STATUS_MESSAGES[video.status] || STATUS_MESSAGES.generating;
  const isComplete = video.status === "complete";
  const isFailed = video.status === "failed";
  const isProcessing = !isComplete && !isFailed;

  const completedAt = video.completedAt
    ? new Date(video.completedAt.seconds * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : null;
  const createdAt = video.createdAt
    ? new Date(video.createdAt.seconds * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : null;

  return (
    <div style={{ padding: "40px 36px", maxWidth: "900px" }}>
      {/* Back nav */}
      <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "0.85rem", textDecoration: "none", marginBottom: "28px", transition: "color 0.15s" }}>
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "28px", alignItems: "start" }}>
        {/* Left: Video / Status */}
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "6px" }}>
            {video.productName || "Untitled Ad"}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: "28px" }}>
            <Clock size={11} style={{ display: "inline", marginRight: "4px" }} />
            Created {createdAt}
          </p>

          {/* Video player or status */}
          <div className="glass-card" style={{ overflow: "hidden" }}>
            {isComplete && video.videoUrl ? (
              <video
                src={video.videoUrl}
                controls
                style={{ width: "100%", display: "block", background: "#000" }}
                poster={video.thumbnailUrl || undefined}
              />
            ) : (
              <div style={{
                paddingTop: "56.25%",
                position: "relative",
                background: "var(--gradient-card)",
              }}>
                <div style={{
                  position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: "20px",
                }}>
                  {isFailed ? (
                    <XCircle size={48} color="var(--danger)" />
                  ) : (
                    <>
                      {/* Animated progress rings */}
                      <div style={{ position: "relative", width: "80px", height: "80px" }}>
                        <div style={{
                          position: "absolute", inset: 0, borderRadius: "50%",
                          border: "3px solid rgba(108,99,255,0.2)",
                        }} />
                        <div style={{
                          position: "absolute", inset: 0, borderRadius: "50%",
                          border: "3px solid transparent",
                          borderTopColor: "var(--accent)",
                          animation: "spin 1s linear infinite",
                        }} />
                        <div style={{
                          position: "absolute", inset: "12px", borderRadius: "50%",
                          background: "rgba(108,99,255,0.1)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <Film size={22} color="var(--accent-light)" />
                        </div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <p style={{ fontWeight: 700, color: statusInfo.color, marginBottom: "6px" }}>
                          {statusInfo.title}
                        </p>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", maxWidth: "320px" }}>
                          {statusInfo.description}
                        </p>
                      </div>
                      <div style={{
                        padding: "8px 18px", borderRadius: "20px",
                        background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)",
                        fontSize: "0.78rem", color: "var(--text-muted)",
                        animation: "pulse 2s ease-in-out infinite",
                      }}>
                        This page updates automatically — no need to refresh
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {isComplete && video.videoUrl && (
            <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
              <a href={video.videoUrl} download className="btn-accent" style={{ flex: 1, justifyContent: "center" }}>
                <Download size={16} /> Download Video
              </a>
              <button
                onClick={() => navigator.clipboard.writeText(video.videoUrl!)}
                className="btn-ghost"
              >
                <Share2 size={15} /> Copy Link
              </button>
            </div>
          )}

          {isFailed && (
            <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
              <Link href="/dashboard/create" className="btn-accent" style={{ flex: 1, justifyContent: "center" }}>
                Try again
              </Link>
            </div>
          )}
        </div>

        {/* Right: Details panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Status */}
          <div className="glass-card" style={{ padding: "20px" }}>
            <h3 style={{ fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: 600, marginBottom: "14px" }}>Status</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {isComplete ? <CheckCircle size={18} color="var(--success)" /> : isFailed ? <XCircle size={18} color="var(--danger)" /> : <Loader2 size={18} className="animate-spin" color="var(--warning)" />}
              <span style={{ fontWeight: 700, color: statusInfo.color, fontSize: "0.9rem", textTransform: "capitalize" }}>
                {video.status.replace(/_/g, " ")}
              </span>
            </div>
            {completedAt && (
              <p style={{ marginTop: "8px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Completed: {completedAt}
              </p>
            )}
          </div>

          {/* Script */}
          {video.script && (
            <div className="glass-card" style={{ padding: "20px" }}>
              <h3 style={{ fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: 600, marginBottom: "14px" }}>Script</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.7 }}>
                {video.script}
              </p>
            </div>
          )}

          {/* Details */}
          <div className="glass-card" style={{ padding: "20px" }}>
            <h3 style={{ fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", fontWeight: 600, marginBottom: "14px" }}>Details</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { label: "Avatar", value: video.avatarId?.replace("avatar_", "") || "—" },
                { label: "Voice", value: video.voiceId?.replace("voice_", "") || "—" },
                { label: "Job ID", value: video.heygenJobId ? `${video.heygenJobId.slice(0, 12)}...` : "—" },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
                  <span style={{ color: "var(--text-muted)" }}>{label}</span>
                  <span style={{ color: "var(--text-secondary)", fontWeight: 600, textTransform: "capitalize" }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
