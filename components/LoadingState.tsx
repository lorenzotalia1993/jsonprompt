export default function LoadingState() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[["45%"], ["100%"], ["75%"], [], ["30%"], ["88%"], ["60%"]].map((args, i) =>
        args.length ? (
          <div key={i} style={{
            height: 10, borderRadius: 5,
            background: "rgba(0,230,118,0.08)",
            width: args[0],
            animation: `pulse 1.6s ${i * 0.1}s infinite`,
          }} />
        ) : <div key={i} style={{ height: 8 }} />
      )}
      <p style={{
        textAlign: "center", fontSize: 13,
        color: "var(--text-muted)", marginTop: 16,
        letterSpacing: "-0.01em",
      }}>
        Building your prompt structure...
      </p>
    </div>
  );
}
