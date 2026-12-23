"use client";

import { useEffect, useRef, useState } from "react";
import { CORE_STATES } from "@/data/site";

type Params = { speed: number; wobble: number; nodes: number; nodeColor: string; wave: number };

/** Motion profile per core state, mirroring the desktop HUD (User Manual §2). */
const PARAMS: Record<string, Params> = {
  idle: { speed: 0.18, wobble: 0.015, nodes: 0, nodeColor: "#22d3ee", wave: 0 },
  listening: { speed: 0.25, wobble: 0.03, nodes: 0, nodeColor: "#34d399", wave: 0.09 },
  thinking: { speed: 0.75, wobble: 0.025, nodes: 4, nodeColor: "#c7d2fe", wave: 0 },
  tool: { speed: 0.35, wobble: 0.02, nodes: 3, nodeColor: "#fbbf24", wave: 0 },
  speaking: { speed: 0.3, wobble: 0.03, nodes: 0, nodeColor: "#2dd4bf", wave: 0.07 },
  approval: { speed: 0.12, wobble: 0.05, nodes: 0, nodeColor: "#fb923c", wave: 0 },
};

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Evenly distributed points on a unit sphere (Fibonacci lattice). */
function spherePoints(count: number) {
  const pts: { x: number; y: number; z: number; phase: number }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, phase: (i * 7.31) % (Math.PI * 2) });
  }
  return pts;
}

export function NeuralCore({ className = "", interactive = true }: { className?: string; interactive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stateIndex, setStateIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const target = useRef({ color: hexToRgb(CORE_STATES[0].color), params: PARAMS.idle });

  const state = CORE_STATES[stateIndex];

  useEffect(() => {
    target.current = { color: hexToRgb(state.color), params: PARAMS[state.id] };
  }, [state]);

  // Cycle through the core states like a live session.
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setStateIndex((i) => (i + 1) % CORE_STATES.length), 3200);
    return () => window.clearInterval(t);
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 640;
    const pts = spherePoints(small ? 520 : 900);
    const color = [...target.current.color] as [number, number, number];
    let speed = target.current.params.speed;
    let wobble = target.current.params.wobble;
    let wave = target.current.params.wave;
    let angle = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);

    function frame(now: number) {
      raf = 0;
      if (!ctx) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;
      const goal = target.current;
      const k = 1 - Math.pow(0.02, dt); // smooth easing towards the next state
      for (let i = 0; i < 3; i++) color[i] += (goal.color[i] - color[i]) * k;
      speed += (goal.params.speed - speed) * k;
      wobble += (goal.params.wobble - wobble) * k;
      wave += (goal.params.wave - wave) * k;
      angle += speed * dt;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.34;
      const [r, g, b] = color.map(Math.round);

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.35);
      glow.addColorStop(0, `rgba(${r},${g},${b},0.30)`);
      glow.addColorStop(0.55, `rgba(${r},${g},${b},0.08)`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.38;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const pulse = goal.params === PARAMS.approval ? 1 + Math.sin(t * 4) * 0.03 : 1;

      for (const p of pts) {
        const eq = wave * Math.sin(t * 9 + p.phase * 3) * (1 - Math.abs(p.y));
        const rr = (1 + wobble * Math.sin(t * 2.2 + p.phase) + eq) * pulse;
        let x = p.x * cosA - p.z * sinA;
        let z = p.x * sinA + p.z * cosA;
        const y = p.y * cosT - z * sinT;
        z = p.y * sinT + z * cosT;
        x *= rr;
        const depth = (z * rr + 1) / 2; // 0 back → 1 front
        const scale = 1.6 / (2.6 - z * rr);
        const px = cx + x * R * scale;
        const py = cy + y * rr * R * scale;
        ctx.globalAlpha = 0.12 + depth * 0.78;
        ctx.fillStyle = `rgb(${Math.min(255, r + depth * 60)},${Math.min(255, g + depth * 60)},${Math.min(255, b + depth * 50)})`;
        const s = 0.6 + depth * 1.3;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      // Orbiting nodes (thinking) / satellites (running a tool)
      const n = goal.params.nodes;
      for (let i = 0; i < n; i++) {
        const a = t * (goal.params === PARAMS.thinking ? 1.6 : 0.9) + (i * Math.PI * 2) / n;
        const orbit = R * (1.12 + 0.06 * Math.sin(t + i));
        const nx = cx + Math.cos(a) * orbit;
        const ny = cy + Math.sin(a) * orbit * 0.42;
        ctx.beginPath();
        ctx.fillStyle = goal.params.nodeColor;
        ctx.shadowColor = goal.params.nodeColor;
        ctx.shadowBlur = 14;
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.font = `600 ${Math.max(10, R * 0.075)}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(236,235,255,0.82)";
      ctx.fillText("S . A . M . M . I .", cx, cy);

      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    const onVisibility = () => {
      if (!document.hidden && visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div ref={wrapRef} className="relative aspect-square w-full">
        {/* Concentric HUD rings */}
        <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="200" cy="200" r="194" fill="none" stroke="rgb(255 255 255 / 0.07)" strokeDasharray="3 7" />
          <g className="animate-spin-slow" style={{ transformOrigin: "200px 200px" }}>
            <circle cx="200" cy="200" r="178" fill="none" stroke={state.color} strokeOpacity="0.45" strokeWidth="2" strokeDasharray="80 60 20 60" strokeLinecap="round" style={{ transition: "stroke 1s" }} />
          </g>
          <g className="animate-spin-slower" style={{ transformOrigin: "200px 200px" }}>
            <circle cx="200" cy="200" r="162" fill="none" stroke="rgb(139 124 248 / 0.35)" strokeDasharray="2 10" />
            <circle cx="200" cy="200" r="150" fill="none" stroke={state.color} strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="140 90" style={{ transition: "stroke 1s" }} />
          </g>
        </svg>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={`Neural core animation, state: ${state.label}`} />
      </div>

      <div className="mt-2 flex flex-col items-center gap-3">
        <span
          className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.3em]"
          style={{ borderColor: `${state.color}66`, color: state.color, transition: "color 1s, border-color 1s" }}
          aria-live="polite"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: state.color, boxShadow: `0 0 10px ${state.color}` }} />
          {state.label}
        </span>
        {interactive && (
          <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Preview core states">
            {CORE_STATES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStateIndex(i);
                  setPaused(true);
                }}
                title={`${s.label}: ${s.note}`}
                aria-label={`Show ${s.label} state`}
                aria-pressed={i === stateIndex}
                className="group grid h-6 w-6 place-items-center rounded-full"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full transition group-hover:scale-125"
                  style={{ background: s.color, opacity: i === stateIndex ? 1 : 0.35, boxShadow: i === stateIndex ? `0 0 10px ${s.color}` : "none" }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
