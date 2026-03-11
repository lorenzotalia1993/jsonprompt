"use client";

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function PromptInput({ value, onChange, onSubmit, isLoading }: PromptInputProps) {
  return (
    <div>
      <label style={{
        display: "block",
        fontSize: 11, fontWeight: 700,
        color: "var(--text-sub)",
        letterSpacing: "0.08em", textTransform: "uppercase",
        marginBottom: 12,
      }}>
        Your image prompt
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") onSubmit(); }}
        placeholder="e.g. a warrior standing in a misty forest at golden hour..."
        rows={4}
        disabled={isLoading}
        style={{
          width: "100%",
          background: "var(--bg-input)",
          border: "1px solid var(--border)",
          borderRadius: 12,
          padding: "14px 16px",
          fontSize: 15,
          color: "var(--text)",
          resize: "none",
          lineHeight: 1.6,
          letterSpacing: "-0.01em",
          transition: "border-color 0.2s",
        }}
        onFocus={(e) => { e.target.style.borderColor = "rgba(0,230,118,0.4)"; }}
        onBlur={(e) => { e.target.style.borderColor = "var(--border)"; }}
      />

      <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>⌘ Return to submit</span>
        <button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          style={{
            background: value.trim() && !isLoading ? "var(--green)" : "var(--bg-input)",
            color: value.trim() && !isLoading ? "#091a0c" : "var(--text-muted)",
            border: value.trim() && !isLoading ? "none" : "1px solid var(--border)",
            borderRadius: 50,
            padding: "10px 24px",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            transition: "all 0.2s",
            cursor: value.trim() && !isLoading ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", gap: 8,
          }}
        >
          {isLoading ? "Analyzing..." : <>Analyze Prompt <span style={{ fontSize: 11 }}>›</span></>}
        </button>
      </div>
    </div>
  );
}
