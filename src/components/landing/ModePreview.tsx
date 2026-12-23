"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Cloud, Cpu, Globe2, Lock, RotateCcw, ShieldAlert, Wifi, X, Zap } from "lucide-react";
import { MODES, type ModeId } from "@/data/site";

type Decision = "pending" | "approved" | "denied" | "timeout";

const MODE_ICONS: Record<ModeId, typeof Lock> = { offline: Lock, hybrid: Zap, online: Globe2 };

/** Baseline telemetry per mode — Offline keeps the local model hot on the GPU. */
const BASE: Record<ModeId, { cpu: number; ram: number; gpu: number; vram: number; down: number }> = {
  offline: { cpu: 18, ram: 62, gpu: 41, vram: 2.6, down: 0 },
  hybrid: { cpu: 14, ram: 58, gpu: 22, vram: 2.3, down: 180 },
  online: { cpu: 9, ram: 49, gpu: 4, vram: 0.6, down: 420 },
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

function Meter({ label, value, display, color }: { label: string; value: number; display: string; color: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-mute">{label}</span>
        <span className="font-mono text-sm font-semibold text-white tabular-nums">{display}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/6">
        <motion.div className="h-full rounded-full" style={{ background: color }} animate={{ width: `${clamp(value, 2, 100)}%` }} transition={{ duration: 0.8 }} />
      </div>
    </div>
  );
}

export function ModePreview() {
  const [mode, setMode] = useState<ModeId>("hybrid");
  const [decision, setDecision] = useState<Exclude<Decision, "timeout">>("pending");
  const [seconds, setSeconds] = useState(90);
  const [tele, setTele] = useState(BASE.hybrid);
  const m = MODES[mode];

  // Live telemetry, refreshed every 2 s like the desktop panel.
  useEffect(() => {
    const id = window.setInterval(() => {
      setTele((prev) => {
        const b = BASE[mode];
        const drift = (cur: number, base: number, spread: number, lo: number, hi: number) =>
          clamp(cur + (base - cur) * 0.35 + (Math.random() - 0.5) * spread, lo, hi);
        return {
          cpu: drift(prev.cpu, b.cpu, 10, 2, 95),
          ram: drift(prev.ram, b.ram, 3, 20, 95),
          gpu: drift(prev.gpu, b.gpu, 14, 0, 99),
          vram: drift(prev.vram, b.vram, 0.2, 0.2, 4),
          down: mode === "offline" ? 0 : drift(prev.down, b.down, 140, 0, 2000),
        };
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [mode]);

  // Approval countdown: no answer in 90 s → denied automatically.
  const expired = seconds === 0;
  useEffect(() => {
    if (decision !== "pending" || expired) return;
    const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [decision, expired]);
  const outcome: Decision = decision === "pending" && expired ? "timeout" : decision;

  const reset = () => {
    setDecision("pending");
    setSeconds(90);
  };

  const status =
    outcome === "pending"
      ? { text: "PENDING", cls: "text-orange border-orange/40 bg-orange/10" }
      : outcome === "approved"
        ? { text: "APPROVED", cls: "text-emerald border-emerald/40 bg-emerald/10" }
        : { text: "DENIED", cls: "text-rose border-rose/40 bg-rose/10" };

  return (
    <div className="glass overflow-hidden rounded-3xl shadow-[0_40px_120px_-40px_rgba(139,124,248,0.35)]">
      {/* HUD title bar */}
      <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald/70" />
          <span className="ml-3 font-mono text-[11px] tracking-[0.25em] text-ink-mute">S.A.M.M.I. HUD</span>
        </div>
        <div role="tablist" aria-label="Network mode" className="grid grid-cols-3 rounded-xl border border-line bg-abyss/70 p-1">
          {(Object.keys(MODES) as ModeId[]).map((id) => {
            const Icon = MODE_ICONS[id];
            const active = id === mode;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMode(id)}
                className={`relative flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:px-4 ${active ? "text-[#120f2b]" : "text-ink-soft hover:text-white"}`}
              >
                {active && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-lg" style={{ background: MODES[id].accent }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <Icon className="relative h-3.5 w-3.5" />
                <span className="relative">{MODES[id].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-px bg-line lg:grid-cols-[1.25fr_1fr]">
        {/* Mode details + activity */}
        <div className="min-w-0 space-y-5 bg-surface/95 p-5 sm:p-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em]" style={{ color: m.accent }}>
              {m.route}
            </p>
            <AnimatePresence mode="wait">
              <motion.dl
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {[
                  { icon: Cpu, k: "AI brain", v: m.brain },
                  { icon: Wifi, k: "Web tools", v: m.web },
                  { icon: Cloud, k: "Media", v: m.media },
                  { icon: Zap, k: "Voice", v: m.voice },
                ].map(({ icon: Icon, k, v }) => (
                  <div key={k} className="rounded-xl border border-line bg-abyss/50 p-3">
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
                      <Icon className="h-3.5 w-3.5" /> {k}
                    </dt>
                    <dd className="mt-1 text-[13px] leading-snug text-ink-soft">{v}</dd>
                  </div>
                ))}
              </motion.dl>
            </AnimatePresence>
            <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-ink-mute">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: m.accent }} />
              {m.privacy}
            </p>
          </div>

          {/* Approval gate */}
          <div className="rounded-2xl border border-orange/30 bg-gradient-to-b from-orange/[0.07] to-transparent p-4" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-orange" /> Tier 2 · needs your approval
              </p>
              <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] tracking-wider ${status.cls}`}>{status.text}</span>
            </div>
            <div className="mt-3 space-y-2 text-[13px]">
              <p className="text-ink-mute">
                <span className="font-mono text-[11px] text-ink-mute">YOU · 🎙</span>{" "}
                <span className="text-ink-soft">Hey Sammi, Spotify bondho koro</span>
              </p>
              <p className="break-words rounded-lg border border-line bg-abyss/60 px-3 py-2 font-mono text-xs text-ink-soft">
                TOOL · <span className="text-amber">close_app</span> {"{ "}name: <span className="text-cyan">&quot;Spotify&quot;</span>, force: <span className="text-cyan">false</span>
                {" }"}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {outcome === "pending" ? (
                <motion.div key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={() => setDecision("approved")} className="btn flex-1 bg-emerald/90 py-2.5 text-[#05261b] hover:bg-emerald">
                      <Check className="h-4 w-4" /> Approve <span className="kbd ml-1 border-black/20 bg-black/10 text-[#05261b]">Y</span>
                    </button>
                    <button type="button" onClick={() => setDecision("denied")} className="btn btn-secondary flex-1 py-2.5">
                      <X className="h-4 w-4" /> Deny <span className="kbd ml-1">N</span>
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/6">
                      <div className="h-full bg-orange/70 transition-[width] duration-1000 ease-linear" style={{ width: `${(seconds / 90) * 100}%` }} />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-ink-mute">auto-deny in {seconds}s</span>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex items-start justify-between gap-3">
                  <p className="text-[13px] leading-relaxed text-ink-soft">
                    {outcome === "approved" && (
                      <>
                        <span className="font-semibold text-emerald">S.A.M.M.I.</span> Spotify closed gracefully — no force-kill needed. (412 ms)
                      </>
                    )}
                    {outcome === "denied" && (
                      <>
                        <span className="font-semibold text-rose">Denied.</span> Nothing ran. Spotify is still open.
                      </>
                    )}
                    {outcome === "timeout" && (
                      <>
                        <span className="font-semibold text-rose">No answer in 90 s</span> — denied automatically. Nothing ran.
                      </>
                    )}
                  </p>
                  <button type="button" onClick={reset} className="btn btn-ghost shrink-0 px-2.5 py-1.5 text-xs">
                    <RotateCcw className="h-3.5 w-3.5" /> Replay
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Telemetry */}
        <div className="min-w-0 space-y-5 bg-surface/95 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] tracking-[0.22em] text-cyan">LIVE TELEMETRY</p>
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-mute">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" /> every 2 s
            </span>
          </div>
          <Meter label="CPU" value={tele.cpu} display={`${tele.cpu.toFixed(0)}%`} color="linear-gradient(90deg,#22d3ee,#818cf8)" />
          <Meter label="RAM" value={tele.ram} display={`${((tele.ram / 100) * 15.7).toFixed(1)} / 15.7 GB`} color="linear-gradient(90deg,#34d399,#22d3ee)" />
          <Meter label="GPU" value={tele.gpu} display={`${tele.gpu.toFixed(0)}% · ${(52 + tele.gpu * 0.3).toFixed(0)}°C`} color="linear-gradient(90deg,#818cf8,#a79cfb)" />
          <Meter label="VRAM" value={(tele.vram / 4) * 100} display={`${tele.vram.toFixed(1)} / 4.0 GB`} color="linear-gradient(90deg,#8b7cf8,#fb923c)" />
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-mute">Network</span>
            <span className="font-mono text-sm font-semibold tabular-nums text-emerald">
              ↓{tele.down.toFixed(0)} KB/s <span className="text-cyan">↑{(tele.down * 0.12).toFixed(0)} KB/s</span>
            </span>
          </div>
          <div className="rounded-xl border border-line bg-abyss/50 p-3 text-[12px] leading-relaxed text-ink-mute">
            <span className="text-ink-soft">Thermal guard:</span> at 80 °C (Balanced) Sammy unloads its own model from the GPU and holds until the GPU stays 8 °C cooler for a minute.
          </div>
        </div>
      </div>
    </div>
  );
}
