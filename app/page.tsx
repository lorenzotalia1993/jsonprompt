"use client";

import { useState } from "react";
import PromptInput from "@/components/PromptInput";
import JsonViewer from "@/components/JsonViewer";
import LoadingState from "@/components/LoadingState";

const EXAMPLES = [
  { label: "Fantasy", prompt: "a samurai standing in a bamboo forest at golden hour, fog rolling in" },
  { label: "Sci-Fi", prompt: "a lone astronaut on a red desert planet, distant twin suns on the horizon" },
  { label: "Dark", prompt: "a witch casting a spell inside a crumbling gothic library during a storm" },
  { label: "Urban", prompt: "a cyberpunk street market at night, neon reflections on wet pavement" },
  { label: "Epic", prompt: "a dragon perched on a mountain peak above the clouds at sunrise" },
  { label: "Portrait", prompt: "a tired detective in a smoky 1940s office, rain against the window" },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (override?: string) => {
    const value = override ?? prompt;
    if (!value.trim() || isLoading) return;
    if (override) setPrompt(override);
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong"); return; }
      setResult(data);
    } catch {
      setError("Failed to connect to the server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ position: "relative", zIndex: 1 }}>

      {/* ── Navbar ──────────────────────────────────────────── */}
      <div style={{ padding: "16px 24px 0", display: "flex", justifyContent: "center" }}>
        <nav style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          width: "100%", maxWidth: 900,
          background: "rgba(13,32,16,0.85)", backdropFilter: "blur(16px)",
          border: "1px solid var(--border-card)", borderRadius: 50,
          padding: "10px 10px 10px 20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 26, height: 26, borderRadius: 6, background: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M7 2l5 5-5 5" stroke="#091a0c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text)", letterSpacing: "-0.01em" }}>PromptJSON</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            {[["How it works", "how-it-works"], ["Examples", "examples"]].map(([label, id]) => (
              <span key={id} onClick={() => scrollTo(id)} style={{ fontSize: 13, color: "var(--text-sub)", cursor: "pointer", letterSpacing: "-0.01em" }}>
                {label}
              </span>
            ))}
          </div>
          <button onClick={() => scrollTo("tool-section")} style={{
            background: "var(--green)", color: "#091a0c", border: "none",
            borderRadius: 50, padding: "9px 20px", fontSize: 13, fontWeight: 700,
            letterSpacing: "-0.01em", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
          }}>
            Try Free <span style={{ fontSize: 11 }}>›</span>
          </button>
        </nav>
      </div>

      {/* ── Hero + Tool (together) ───────────────────────────── */}
      <div id="tool-section" style={{ maxWidth: 760, margin: "0 auto", padding: "72px 24px 80px" }}>

        {/* Badge */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            border: "1px solid var(--green-border)", borderRadius: 50,
            padding: "5px 16px 5px 10px", background: "rgba(0,230,118,0.05)",
          }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--green)", display: "inline-block", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 12, color: "var(--green)", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              100% local · No API · No tokens
            </span>
          </div>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: "clamp(36px, 5.5vw, 62px)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em", color: "var(--text)", textAlign: "center", marginBottom: 16 }}>
          The <em style={{ fontStyle: "italic" }}>Fastest</em> Way to<br />
          <span style={{ color: "var(--green)" }}>Build</span> Better Prompts.
        </h1>

        {/* Subtitle */}
        <p style={{ fontSize: 16, color: "var(--text-sub)", maxWidth: 420, margin: "0 auto 40px", lineHeight: 1.65, letterSpacing: "-0.01em", textAlign: "center" }}>
          Write a simple idea. Get a fully-structured JSON + ready-to-paste prompt optimized for nanobanana2.
        </p>

        {/* ─ Input ─ */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 20, padding: 24, marginBottom: 16 }}>
          <PromptInput value={prompt} onChange={setPrompt} onSubmit={() => handleSubmit()} isLoading={isLoading} />
        </div>

        {/* Error */}
        {error && (
          <div style={{ border: "1px solid rgba(239,68,68,0.3)", borderRadius: 14, padding: "14px 18px", background: "rgba(239,68,68,0.07)", marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: "#f87171", margin: 0 }}>{error}</p>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 20, padding: 28 }}>
            <LoadingState />
          </div>
        )}

        {/* Result */}
        {result && !isLoading && (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 20, padding: 28 }}>
            <JsonViewer data={result} />
          </div>
        )}

        {/* Model strip */}
        <div style={{ marginTop: 48 }}>
          <div style={{ borderTop: "1px solid var(--border)", marginBottom: 24 }} />
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 18, textAlign: "center" }}>
            Optimized for
          </p>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 36, flexWrap: "wrap" }}>
            {["nanobanana2", "Midjourney", "DALL·E", "Stable Diffusion", "Flux"].map((name) => (
              <span key={name} style={{
                fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em",
                color: name === "nanobanana2" ? "var(--green)" : "var(--text-muted)",
              }}>{name}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ── How It Works ────────────────────────────────────── */}
      <div id="how-it-works" style={{ maxWidth: 860, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 52 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>How it works</p>
          <h2 style={{ fontSize: "clamp(26px, 4vw, 42px)", fontWeight: 800, letterSpacing: "-0.03em", color: "var(--text)", lineHeight: 1.1 }}>
            Your prompt is vague.<br /><span style={{ color: "var(--green)" }}>Image models need precision.</span>
          </h2>
        </div>

        {/* Before → After diagram */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 48px 1fr", gap: 12, alignItems: "center", marginBottom: 52 }}>
          {/* Before */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 16, padding: 24 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>What you write</p>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-card)", borderRadius: 10, padding: "12px 16px", marginBottom: 18 }}>
              <p style={{ fontSize: 15, color: "var(--text)", margin: 0, fontStyle: "italic" }}>"a girl in a forest"</p>
            </div>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 10, fontWeight: 600 }}>Missing details:</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["lighting?", "clothing?", "mood?", "angle?", "style?", "time of day?", "season?", "lens?"].map((t) => (
                <span key={t} style={{ fontSize: 11, color: "#4a6b50", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 50, padding: "3px 10px" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Arrow */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(0,230,118,0.1)", border: "1px solid var(--green-border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "var(--green)", fontSize: 18, lineHeight: 1 }}>›</span>
            </div>
          </div>

          {/* After */}
          <div style={{ background: "rgba(0,230,118,0.04)", border: "1px solid rgba(0,230,118,0.2)", borderRadius: 16, padding: 24 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>What the model receives</p>
            {[
              ['"subject"', '"young woman, flowing dress"'],
              ['"lighting"', '"golden hour, low-angle rim"'],
              ['"mood"', '"mysterious and serene"'],
              ['"lens"', '"f/1.4 anamorphic, bokeh"'],
              ['"style"', '"photorealistic, ARRI, 8k"'],
              ['"ready_prompt"', '"young woman wearing…"'],
            ].map(([key, val]) => (
              <div key={key} style={{ fontSize: 12, fontFamily: "monospace", marginBottom: 7, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={{ color: "#00e676", flexShrink: 0 }}>{key}:</span>
                <span style={{ color: "#d1fae5" }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 steps */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            { n: "01", title: "Write naturally", body: "Type your idea the way you'd describe it to a friend. No special syntax." },
            { n: "02", title: "Instant analysis", body: "Every implicit detail — lighting, lens, mood, pose, season — is filled in automatically." },
            { n: "03", title: "Paste & generate", body: "Copy the ready_prompt directly into nanobanana2, Midjourney, Flux, or any model." },
          ].map(({ n, title, body }) => (
            <div key={n} style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 16, padding: 24 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", letterSpacing: "0.08em", display: "block", marginBottom: 10 }}>{n}</span>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: "var(--text-sub)", lineHeight: 1.6 }}>{body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Examples ────────────────────────────────────────── */}
      <div id="examples" style={{ maxWidth: 860, margin: "0 auto", padding: "0 24px 100px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--green)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Examples</p>
          <h2 style={{ fontSize: "clamp(24px, 3.5vw, 36px)", fontWeight: 800, letterSpacing: "-0.03em", color: "var(--text)" }}>
            Try one of these
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          {EXAMPLES.map(({ label, prompt: p }) => (
            <button
              key={p}
              onClick={() => handleSubmit(p)}
              style={{
                background: "var(--bg-card)", border: "1px solid var(--border-card)",
                borderRadius: 14, padding: "18px 20px", textAlign: "left",
                cursor: "pointer", transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,230,118,0.3)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-card)"; }}
            >
              <span style={{ fontSize: 10, fontWeight: 700, color: "var(--green)", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>{label}</span>
              <span style={{ fontSize: 14, color: "var(--text-sub)", lineHeight: 1.5, display: "block", fontStyle: "italic" }}>"{p}"</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10, display: "block" }}>Try this →</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
