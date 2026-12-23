"use client"; // Replaces the root layout when it fails, so it brings its own <html> and <body>.

import { useEffect } from "react";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#030812", color: "#e2e8f0", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ letterSpacing: "0.3em", fontSize: 12, color: "#67e8f9" }}>S.A.M.M.I. (Sophisticated Adaptive Multimodal Machine Intelligence)</p>
          <h1 style={{ fontSize: 28, margin: "12px 0" }}>Something went wrong.</h1>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 16, padding: "10px 20px", borderRadius: 12, border: 0, background: "#22d3ee", color: "#02121a", fontWeight: 600, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
