"use client";

import { useState } from "react";

interface JsonViewerProps {
  data: Record<string, unknown>;
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      style={{
        background: copied ? "rgba(0,230,118,0.2)" : "rgba(0,230,118,0.08)",
        border: "1px solid rgba(0,230,118,0.3)",
        borderRadius: 50, padding: "5px 14px",
        fontSize: 12, fontWeight: 700, color: "var(--green)",
        cursor: "pointer", transition: "all 0.15s", letterSpacing: "-0.01em",
      }}
    >
      {copied ? "✓ Copied!" : label}
    </button>
  );
}

function syntaxColor(json: string): string {
  return json.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (m) => {
      if (/^"/.test(m)) {
        if (/:$/.test(m)) return `<span style="color:#00e676">${m}</span>`;
        return `<span style="color:#d1fae5">${m}</span>`;
      }
      if (/true|false/.test(m)) return `<span style="color:#fbbf24">${m}</span>`;
      if (/null/.test(m)) return `<span style="color:#4a6b50">${m}</span>`;
      return `<span style="color:#fb923c">${m}</span>`;
    }
  );
}

export default function JsonViewer({ data }: JsonViewerProps) {
  const suggestion = typeof data._suggestion === "string" ? data._suggestion : null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _suggestion, ...jsonData } = data;
  const fullJson = JSON.stringify(jsonData, null, 2);

  return (
    <div>
      {/* Suggestion — only if prompt too thin */}
      {suggestion && (
        <div style={{
          border: "1px solid rgba(251,191,36,0.3)", borderRadius: 10,
          padding: "10px 16px", background: "rgba(251,191,36,0.05)", marginBottom: 20,
          display: "flex", alignItems: "flex-start", gap: 10,
        }}>
          <span style={{ fontSize: 14, flexShrink: 0 }}>💡</span>
          <p style={{ fontSize: 13, color: "#fde68a", lineHeight: 1.55, margin: 0 }}>
            <strong style={{ color: "#fbbf24" }}>Short prompt detected.</strong> {suggestion}
          </p>
        </div>
      )}

      {/* Full JSON */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-sub)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Full JSON Analysis
        </span>
        <CopyBtn text={fullJson} label="Copy JSON" />
      </div>

      <div style={{ background: "var(--bg-input)", border: "1px solid var(--border-card)", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "10px 16px", borderBottom: "1px solid var(--border-card)", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57", display: "inline-block" }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e", display: "inline-block" }} />
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840", display: "inline-block" }} />
          <span style={{ marginLeft: 10, fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>prompt_analysis.json</span>
        </div>
        <pre
          style={{
            margin: 0, padding: "20px 24px",
            overflowX: "auto", overflowY: "auto", maxHeight: 520,
            fontSize: 12.5, lineHeight: 1.7,
            fontFamily: "var(--font-geist-mono), 'SF Mono', Monaco, monospace",
            color: "#d1fae5",
          }}
          dangerouslySetInnerHTML={{ __html: syntaxColor(fullJson) }}
        />
      </div>
    </div>
  );
}
