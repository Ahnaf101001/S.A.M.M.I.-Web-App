import { useId } from "react";

/** Concentric circular S.A.M.M.I. neural emblem. */
export function Emblem({ size = 32, className = "", animated = true }: { size?: number; className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden fill="none">
      <defs>
        <radialGradient id={`core-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ecfeff" />
          <stop offset="45%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id={`ring-${id}`} x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" stroke={`url(#ring-${id})`} strokeOpacity="0.35" strokeDasharray="2 3" />
      <g className={animated ? "animate-spin-slow" : undefined} style={{ transformOrigin: "24px 24px" }}>
        <path d="M24 6.5a17.5 17.5 0 0 1 17.5 17.5" stroke={`url(#ring-${id})`} strokeWidth="2" strokeLinecap="round" />
        <path d="M24 41.5A17.5 17.5 0 0 1 6.5 24" stroke={`url(#ring-${id})`} strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className={animated ? "animate-spin-slower" : undefined} style={{ transformOrigin: "24px 24px" }}>
        <circle cx="24" cy="24" r="12" stroke="#22d3ee" strokeOpacity="0.55" strokeDasharray="10 5" />
      </g>
      <circle cx="24" cy="24" r="6.5" fill={`url(#core-${id})`} />
      <circle cx="24" cy="24" r="2.2" fill="#fff" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`font-display font-bold tracking-[0.18em] ${className}`}>S.A.M.M.I.</span>;
}
