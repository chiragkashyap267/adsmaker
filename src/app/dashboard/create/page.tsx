"use client";
// src/app/dashboard/create/page.tsx
// Multi-step ad creation form: Product → Avatar → Voice → Script → Generate
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { STOCK_AVATARS } from "@/lib/avatars";
import { STOCK_VOICES } from "@/lib/voices";
import {
  ArrowRight, ArrowLeft, Check, Loader2, Wand2,
  RefreshCw, Play, Zap, ChevronRight
} from "lucide-react";

type Step = 1 | 2 | 3 | 4;

const STEP_LABELS: Record<Step, string> = {
  1: "Product Info",
  2: "Avatar",
  3: "Voice",
  4: "Script & Generate",
};

const TONES = ["Professional", "Energetic", "Friendly", "Urgent", "Luxurious", "Funny"];

export default function CreateAdPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState<Step>(1);

  // Form state
  const [productName, setProductName] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [keyBenefits, setKeyBenefits] = useState("");
  const [tone, setTone] = useState("Professional");
  const [selectedAvatarId, setSelectedAvatarId] = useState("");
  const [selectedVoiceId, setSelectedVoiceId] = useState("");
  const [script, setScript] = useState("");

  // Loading states
  const [generatingScript, setGeneratingScript] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [error, setError] = useState("");

  const selectedAvatar = STOCK_AVATARS.find((a) => a.id === selectedAvatarId);
  const selectedVoice = STOCK_VOICES.find((v) => v.id === selectedVoiceId);

  const getAuthHeader = async () => {
    const token = await user?.getIdToken();
    return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  };

  const generateScript = async () => {
    if (!productName) return;
    setGeneratingScript(true);
    setError("");
    try {
      const headers = await getAuthHeader();
      const res = await fetch("/api/generate/script", {
        method: "POST",
        headers,
        body: JSON.stringify({ productName, productUrl, keyBenefits, tone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Script generation failed");
      setScript(data.script);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate script");
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleGenerate = async () => {
    if (!script || !selectedAvatarId || !selectedVoiceId) {
      setError("Please complete all steps before generating");
      return;
    }
    setGeneratingVideo(true);
    setError("");

    try {
      const headers = await getAuthHeader();
      const avatar = STOCK_AVATARS.find((a) => a.id === selectedAvatarId)!;
      const voice = STOCK_VOICES.find((v) => v.id === selectedVoiceId)!;

      // Step 1: Generate audio
      const audioRes = await fetch("/api/generate/audio", {
        method: "POST",
        headers,
        body: JSON.stringify({
          script,
          voiceId: selectedVoiceId,
          elevenLabsVoiceId: voice.elevenLabsVoiceId,
          videoDocId: `temp_${Date.now()}`, // will be replaced by video route
        }),
      });
      const audioData = await audioRes.json();
      if (!audioRes.ok) throw new Error(audioData.error || "Audio generation failed");

      // Step 2: Fire video generation job
      const videoRes = await fetch("/api/generate/video", {
        method: "POST",
        headers,
        body: JSON.stringify({
          audioUrl: audioData.audioUrl,
          avatarId: selectedAvatarId,
          voiceId: selectedVoiceId,
          script,
          productName,
        }),
      });
      const videoData = await videoRes.json();
      if (!videoRes.ok) throw new Error(videoData.error || "Video generation failed");

      // Redirect to the video detail page — it will show real-time status
      router.push(`/dashboard/videos/${videoData.videoId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Generation failed");
      setGeneratingVideo(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return productName.trim().length > 0;
    if (step === 2) return !!selectedAvatarId;
    if (step === 3) return !!selectedVoiceId;
    if (step === 4) return script.trim().length > 0;
    return false;
  };

  return (
    <div style={{ padding: "40px 36px", maxWidth: "900px" }}>
      {/* Header */}
      <div style={{ marginBottom: "36px" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px" }}>Create New Ad</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Fill in the details and we&apos;ll generate your professional AI video ad.
        </p>
      </div>

      {/* Step indicator */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: "40px", gap: "0" }}>
        {([1, 2, 3, 4] as Step[]).map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", flex: s < 4 ? 1 : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
              <div
                className={`step-dot ${step === s ? "active" : step > s ? "completed" : "pending"}`}
                onClick={() => step > s && setStep(s)}
                style={{ cursor: step > s ? "pointer" : "default" }}
              >
                {step > s ? <Check size={14} /> : s}
              </div>
              <span style={{
                fontSize: "0.82rem",
                fontWeight: 600,
                color: step === s ? "var(--text-primary)" : step > s ? "var(--success)" : "var(--text-muted)",
                whiteSpace: "nowrap",
              }}>
                {STEP_LABELS[s]}
              </span>
            </div>
            {s < 4 && (
              <div style={{ flex: 1, height: "1px", background: step > s ? "var(--success)" : "var(--border)", margin: "0 12px", transition: "background 0.3s" }} />
            )}
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "var(--danger)", fontSize: "0.88rem", marginBottom: "24px" }}>
          ⚠️ {error}
        </div>
      )}

      {/* Step 1: Product Info */}
      {step === 1 && (
        <div className="glass-card animate-fade-in" style={{ padding: "36px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "24px" }}>Tell us about your product</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div>
              <label className="label">Product Name *</label>
              <input id="product-name" type="text" className="input-field" placeholder="e.g. NovaSkin Face Serum" value={productName} onChange={(e) => setProductName(e.target.value)} required />
            </div>
            <div>
              <label className="label">Product URL (optional)</label>
              <input id="product-url" type="url" className="input-field" placeholder="https://yourproduct.com" value={productUrl} onChange={(e) => setProductUrl(e.target.value)} />
            </div>
            <div>
              <label className="label">Key Benefits (optional)</label>
              <textarea id="key-benefits" className="input-field" placeholder="e.g. Reduces wrinkles in 7 days, all-natural ingredients, dermatologist approved" value={keyBenefits} onChange={(e) => setKeyBenefits(e.target.value)} style={{ minHeight: "100px" }} />
            </div>
            <div>
              <label className="label">Ad Tone</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {TONES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={tone === t ? "btn-accent" : "btn-ghost"}
                    style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Avatar Selection */}
      {step === 2 && (
        <div className="glass-card animate-fade-in" style={{ padding: "36px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "8px" }}>Choose your AI avatar</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", marginBottom: "24px" }}>
            This avatar will deliver your ad script with perfect lip sync.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "16px" }}>
            {STOCK_AVATARS.map((avatar) => (
              <div
                key={avatar.id}
                className={`avatar-card ${selectedAvatarId === avatar.id ? "selected" : ""}`}
                onClick={() => setSelectedAvatarId(avatar.id)}
              >
                <div style={{ position: "relative", paddingTop: "130%", background: "var(--bg-secondary)" }}>
                  {/* Placeholder avatar — replace with actual images in /public/avatars/ */}
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    background: `linear-gradient(135deg, hsl(${avatar.id.charCodeAt(7) * 15 % 360}, 50%, 25%), hsl(${avatar.id.charCodeAt(7) * 15 % 360 + 40}, 60%, 20%))`,
                  }}>
                    <div style={{ fontSize: "2.5rem" }}>
                      {avatar.gender === "female" ? "👩‍💼" : avatar.gender === "male" ? "👨‍💼" : "🧑‍💼"}
                    </div>
                  </div>
                  {selectedAvatarId === avatar.id && (
                    <div style={{ position: "absolute", top: "8px", right: "8px", width: "22px", height: "22px", borderRadius: "50%", background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={12} color="#fff" />
                    </div>
                  )}
                </div>
                <div style={{ padding: "12px" }}>
                  <p style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: "2px" }}>{avatar.name}</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{avatar.description}</p>
                  <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 8px", borderRadius: "20px", background: "rgba(108,99,255,0.15)", color: "var(--accent-light)", fontSize: "0.68rem", fontWeight: 600 }}>
                    {avatar.style}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Voice Selection */}
      {step === 3 && (
        <div className="glass-card animate-fade-in" style={{ padding: "36px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "8px" }}>Choose a voice</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", marginBottom: "24px" }}>
            Powered by ElevenLabs — the most realistic AI voices available.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {STOCK_VOICES.map((voice) => (
              <div
                key={voice.id}
                className={`voice-card ${selectedVoiceId === voice.id ? "selected" : ""}`}
                onClick={() => setSelectedVoiceId(voice.id)}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "50%", flexShrink: 0,
                      background: voice.gender === "female" ? "rgba(168,85,247,0.15)" : "rgba(59,130,246,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "1.2rem",
                    }}>
                      {voice.gender === "female" ? "👩" : "👨"}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>{voice.name}</p>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{voice.description}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: "20px", background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)", fontSize: "0.72rem" }}>
                      {voice.accent}
                    </span>
                    {selectedVoiceId === voice.id && (
                      <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Check size={12} color="#fff" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Script & Generate */}
      {step === 4 && (
        <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Summary card */}
          <div className="glass-card" style={{ padding: "20px 24px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, marginBottom: "4px" }}>Product</p>
              <p style={{ fontWeight: 700 }}>{productName}</p>
            </div>
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, marginBottom: "4px" }}>Avatar</p>
              <p style={{ fontWeight: 700 }}>{selectedAvatar?.name}</p>
            </div>
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, marginBottom: "4px" }}>Voice</p>
              <p style={{ fontWeight: 700 }}>{selectedVoice?.name}</p>
            </div>
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600, marginBottom: "4px" }}>Tone</p>
              <p style={{ fontWeight: 700 }}>{tone}</p>
            </div>
          </div>

          {/* Script area */}
          <div className="glass-card" style={{ padding: "28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>Ad Script</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>
                  ~75–90 words · 30-second delivery
                </p>
              </div>
              <button
                onClick={generateScript}
                disabled={generatingScript}
                className={script ? "btn-ghost" : "btn-accent"}
                style={{ fontSize: "0.85rem" }}
              >
                {generatingScript ? (
                  <><Loader2 size={14} className="animate-spin" /> Generating...</>
                ) : script ? (
                  <><RefreshCw size={14} /> Regenerate</>
                ) : (
                  <><Wand2 size={14} /> Generate Script</>
                )}
              </button>
            </div>

            {script ? (
              <textarea
                id="script-editor"
                className="input-field"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                style={{ minHeight: "160px", lineHeight: "1.7", fontSize: "0.95rem" }}
              />
            ) : (
              <div
                style={{
                  minHeight: "160px", borderRadius: "12px", border: "1px dashed var(--border)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  gap: "12px", cursor: "pointer", transition: "all 0.2s",
                  background: "rgba(108,99,255,0.03)",
                }}
                onClick={generateScript}
              >
                <Wand2 size={28} color="var(--accent-light)" />
                <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>Click &quot;Generate Script&quot; to create your ad copy</p>
              </div>
            )}

            {script && (
              <p style={{ marginTop: "8px", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {script.split(" ").length} words · You can edit the script above before generating
              </p>
            )}
          </div>

          {/* Generate button */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
            <div style={{ padding: "14px 20px", borderRadius: "12px", background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.2)", display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              <Zap size={14} color="var(--gold)" fill="var(--gold)" />
              Costs <strong style={{ color: "var(--text-primary)" }}>1 credit</strong>
            </div>
            <button
              id="generate-video-btn"
              onClick={handleGenerate}
              disabled={generatingVideo || !script}
              className="btn-accent"
              style={{ padding: "14px 32px", fontSize: "1rem" }}
            >
              {generatingVideo ? (
                <><Loader2 size={16} className="animate-spin" /> Starting generation...</>
              ) : (
                <>Generate Video Ad <Play size={16} fill="white" /></>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "32px" }}>
        <button
          onClick={() => setStep((s) => Math.max(1, s - 1) as Step)}
          className="btn-ghost"
          style={{ visibility: step === 1 ? "hidden" : "visible" }}
        >
          <ArrowLeft size={15} /> Back
        </button>

        {step < 4 && (
          <button
            onClick={() => {
              if (step === 4 - 1 && !script) generateScript();
              setStep((s) => Math.min(4, s + 1) as Step);
            }}
            className="btn-accent"
            disabled={!canProceed()}
          >
            {step === 3 ? "Review & Generate" : "Continue"} <ChevronRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
