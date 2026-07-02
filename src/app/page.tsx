// src/app/page.tsx — AdsMaker Landing Page
import Link from "next/link";
import { Zap, Play, Star, ArrowRight, Check, Mic, Film, Wand2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AdsMaker — Create AI Video Ads in Minutes",
  description: "Turn any product into a professional AI video ad with a lip-synced avatar. No camera. No studio. Just results.",
};

const FEATURES = [
  {
    icon: <Wand2 size={22} />,
    title: "AI Script Writing",
    desc: "GPT-4 writes a high-converting 30-second ad script from just your product name.",
  },
  {
    icon: <Mic size={22} />,
    title: "Human-like Voiceover",
    desc: "ElevenLabs generates the most realistic AI voice narration available anywhere.",
  },
  {
    icon: <Film size={22} />,
    title: "Lip-Synced Avatar Video",
    desc: "An AI avatar delivers your script with perfect lip sync — in under 3 minutes.",
  },
];

const STEPS = [
  { step: "01", title: "Describe your product", desc: "Name, URL, and 2-3 key benefits is all you need." },
  { step: "02", title: "Pick an avatar & voice", desc: "Choose from 6 professional AI presenters and voices." },
  { step: "03", title: "Download your ad", desc: "A studio-quality video ad lands in your dashboard in minutes." },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", position: "relative", overflow: "hidden" }}>
      {/* Background orbs */}
      <div className="glow-orb" style={{ width: "600px", height: "600px", background: "#6c63ff", top: "-200px", left: "50%", transform: "translateX(-50%)" }} />
      <div className="glow-orb" style={{ width: "400px", height: "400px", background: "#a855f7", bottom: "100px", right: "-100px" }} />

      {/* Navbar */}
      <nav className="navbar">
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: "var(--gradient-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={16} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: "1.05rem" }}>
              Ads<span className="gradient-text">Maker</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <Link href="/login" className="btn-ghost" style={{ padding: "8px 18px" }}>Sign in</Link>
            <Link href="/register" className="btn-accent" style={{ padding: "8px 18px" }}>
              Start free <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: "900px", margin: "0 auto", padding: "100px 24px 80px", textAlign: "center" }}>
        <div className="animate-fade-in-up">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 16px", borderRadius: "20px", background: "rgba(108,99,255,0.12)", border: "1px solid rgba(108,99,255,0.3)", color: "var(--accent-light)", fontSize: "0.82rem", fontWeight: 600, marginBottom: "28px" }}>
            <Star size={13} fill="currentColor" />
            3 free videos — no credit card required
          </div>

          <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: "24px" }}>
            Create AI Video Ads<br />
            <span className="gradient-text">In Under 3 Minutes</span>
          </h1>

          <p style={{ fontSize: "1.1rem", color: "var(--text-secondary)", maxWidth: "580px", margin: "0 auto 40px", lineHeight: 1.7 }}>
            AdsMaker turns your product description into a fully produced, lip-synced AI avatar video ad. No camera. No studio. No editing.
          </p>

          <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/register" className="btn-accent" style={{ padding: "14px 32px", fontSize: "1rem" }}>
              Create your first ad free <ArrowRight size={16} />
            </Link>
            <button className="btn-ghost" style={{ padding: "14px 28px", display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.04)" }}>
              <Play size={16} fill="currentColor" /> Watch demo
            </button>
          </div>
        </div>

        {/* Social proof */}
        <div className="animate-fade-in-up delay-200" style={{ marginTop: "48px", display: "flex", alignItems: "center", justifyContent: "center", gap: "24px", flexWrap: "wrap" }}>
          {[
            { value: "3 min", label: "avg. generation time" },
            { value: "$0.54", label: "cost to produce" },
            { value: "6", label: "AI avatars" },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>{stat.value}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: "1100px", margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`glass-card animate-fade-in-up delay-${(i + 1) * 100}`}
              style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "rgba(108,99,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-light)" }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>{f.title}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ maxWidth: "900px", margin: "0 auto", padding: "60px 24px 80px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>How it works</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "48px" }}>Three steps. Three minutes. Done.</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", textAlign: "left" }}>
          {STEPS.map((s) => (
            <div key={s.step} className="glass-card" style={{ padding: "28px" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 900, color: "rgba(108,99,255,0.3)", marginBottom: "12px", lineHeight: 1 }}>{s.step}</div>
              <h3 style={{ fontWeight: 700, marginBottom: "8px" }}>{s.title}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: "700px", margin: "0 auto", padding: "60px 24px 100px", textAlign: "center" }}>
        <div className="glass-card" style={{ padding: "56px 40px", position: "relative", overflow: "hidden" }}>
          <div className="glow-orb" style={{ width: "300px", height: "300px", background: "var(--accent)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", opacity: 0.15 }} />
          <h2 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "16px", position: "relative" }}>
            Ready to make your first ad?
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "32px", position: "relative" }}>
            Get 3 free videos. No credit card required.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap", position: "relative" }}>
            {["No monthly fees", "3 free credits", "Download instantly"].map((t) => (
              <span key={t} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                <Check size={13} color="var(--success)" /> {t}
              </span>
            ))}
          </div>
          <div style={{ marginTop: "28px" }}>
            <Link href="/register" className="btn-accent" style={{ padding: "14px 36px", fontSize: "1rem" }}>
              Get started free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "24px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.82rem" }}>
        © 2026 AdsMaker. Built with Next.js, Firebase, ElevenLabs & HeyGen.
      </footer>
    </div>
  );
}
