"use client";
// src/app/register/page.tsx
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Zap, Mail, Lock, User, ArrowRight, AlertCircle, Check } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const registerUser = async (token: string) => {
    await fetch("/api/user/register", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setError("");
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      const token = await cred.user.getIdToken();
      await registerUser(token);
      // Set cookie BEFORE redirect
      document.cookie = `adsmaker_session=1; path=/; max-age=86400; SameSite=Lax`;
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setError(msg.includes("email-already-in-use") ? "This email is already registered." : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken();
      await registerUser(token);
      // Set cookie BEFORE redirect
      document.cookie = `adsmaker_session=1; path=/; max-age=86400; SameSite=Lax`;
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign-up failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", overflow: "hidden" }}>
      <div className="glow-orb" style={{ width: "500px", height: "500px", background: "#6c63ff", top: "-150px", right: "-150px" }} />
      <div className="glow-orb" style={{ width: "350px", height: "350px", background: "#a855f7", bottom: "-100px", left: "-100px" }} />

      <div className="animate-fade-in-up" style={{ width: "100%", maxWidth: "440px", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "var(--gradient-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={20} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--text-primary)" }}>
              Ads<span className="gradient-text">Maker</span>
            </span>
          </Link>
          <p style={{ marginTop: "12px", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Create your free account — 3 videos included
          </p>
        </div>

        {/* Free credits banner */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", borderRadius: "12px", background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.25)", marginBottom: "20px" }}>
          <Zap size={16} color="var(--accent-light)" fill="var(--accent-light)" />
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            You&apos;ll get <strong style={{ color: "var(--text-primary)" }}>3 free video credits</strong> on signup — no card needed
          </span>
        </div>

        <div className="glass-card" style={{ padding: "36px" }}>
          <button onClick={handleGoogleRegister} disabled={loading} className="btn-ghost" style={{ width: "100%", marginBottom: "20px", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign up with Google
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
            <span style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>or email</span>
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
          </div>

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "10px", marginBottom: "16px", color: "var(--danger)", fontSize: "0.85rem" }}>
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label className="label">Full name</label>
              <div style={{ position: "relative" }}>
                <User size={15} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input id="register-name" type="text" className="input-field" placeholder="Jane Smith" value={name} onChange={(e) => setName(e.target.value)} required style={{ paddingLeft: "40px" }} />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div style={{ position: "relative" }}>
                <Mail size={15} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input id="register-email" type="email" className="input-field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ paddingLeft: "40px" }} />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={15} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input id="register-password" type="password" className="input-field" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} style={{ paddingLeft: "40px" }} />
              </div>
            </div>
            <button type="submit" id="register-submit" className="btn-accent" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: "4px" }}>
              {loading ? <><span className="spinner" /> Creating account...</> : <>Create account <ArrowRight size={15} /></>}
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "20px", padding: "14px", borderRadius: "10px", background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
            {["3 free video credits", "No credit card required", "Cancel anytime"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                <Check size={13} color="var(--success)" /> {t}
              </div>
            ))}
          </div>

          <p style={{ textAlign: "center", marginTop: "20px", color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "var(--accent-light)", fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
