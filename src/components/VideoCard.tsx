"use client";
// src/components/VideoCard.tsx
import { VideoDoc } from "@/hooks/useVideoStatus";
import { Play, Download, Clock, CheckCircle, XCircle, Loader2, Film } from "lucide-react";
import Link from "next/link";

interface VideoCardProps {
  video: VideoDoc;
}

const STATUS_CONFIG = {
  generating: { label: "Generating Script & Audio", class: "badge-generating", icon: <Loader2 size={10} className="animate-spin" /> },
  generating_audio: { label: "Creating Voice", class: "badge-generating", icon: <Loader2 size={10} className="animate-spin" /> },
  audio_ready: { label: "Starting Video...", class: "badge-processing", icon: <Loader2 size={10} className="animate-spin" /> },
  processing: { label: "Rendering Video", class: "badge-processing", icon: <Loader2 size={10} className="animate-spin" /> },
  complete: { label: "Ready", class: "badge-complete", icon: <CheckCircle size={10} /> },
  failed: { label: "Failed", class: "badge-failed", icon: <XCircle size={10} /> },
};

export function VideoCard({ video }: VideoCardProps) {
  const status = STATUS_CONFIG[video.status] || STATUS_CONFIG.generating;
  const isComplete = video.status === "complete";
  const isFailed = video.status === "failed";
  const isProcessing = !isComplete && !isFailed;

  const createdDate = video.createdAt
    ? new Date(video.createdAt.seconds * 1000).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <Link href={`/dashboard/videos/${video.id}`} style={{ textDecoration: "none" }}>
      <div className="video-card" style={{ height: "100%" }}>
        {/* Thumbnail area */}
        <div
          style={{
            position: "relative",
            paddingTop: "56.25%", // 16:9 aspect ratio
            background: "var(--gradient-card)",
            overflow: "hidden",
          }}
        >
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.productName}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {isProcessing ? (
                <>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "rgba(108,99,255,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Loader2 size={24} color="var(--accent-light)" className="animate-spin" />
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center", padding: "0 12px" }}>
                    {status.label}...
                  </div>
                </>
              ) : isFailed ? (
                <XCircle size={32} color="var(--danger)" />
              ) : (
                <Film size={32} color="var(--text-muted)" />
              )}
            </div>
          )}

          {/* Play overlay for complete videos */}
          {isComplete && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.3)",
                opacity: 0,
                transition: "opacity 0.2s",
              }}
              className="play-overlay"
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.9)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Play size={20} color="#000" fill="#000" />
              </div>
            </div>
          )}

          {/* Status badge */}
          <div style={{ position: "absolute", top: "10px", left: "10px" }}>
            <span className={`badge ${status.class}`}>
              {status.icon}
              {status.label}
            </span>
          </div>
        </div>

        {/* Card content */}
        <div style={{ padding: "16px" }}>
          <p style={{
            fontWeight: 600,
            fontSize: "0.95rem",
            color: "var(--text-primary)",
            marginBottom: "6px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {video.productName || "Untitled Ad"}
          </p>

          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "10px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.78rem" }}>
              <Clock size={12} />
              {createdDate}
            </div>

            {isComplete && video.videoUrl && (
              <a
                href={video.videoUrl}
                download
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  color: "var(--accent-light)",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <Download size={12} />
                Download
              </a>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .video-card:hover .play-overlay { opacity: 1 !important; }
      `}</style>
    </Link>
  );
}
