import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";

const PIPELINE = [
  {
    step: "01",
    title: "Hear",
    color: "#34d399",
    items: ["Push-to-talk · “Hey Sammi” VAD", "faster-whisper STT on CUDA", "Confidence check (≥ 55 %)", "EN / বাংলা / Banglish detection"],
  },
  {
    step: "02",
    title: "Route",
    color: "#818cf8",
    items: ["Fast router for common commands", "LLM planner chains tools", "Mode policy: Offline · Hybrid · Online", "Small-model prompt (≤ 4 B params)"],
  },
  {
    step: "03",
    title: "Gate",
    color: "#fb923c",
    items: ["JSON-schema argument validation", "Tier 1 runs · Tier 2 waits for yes", "Privacy exclusion list + shell policy", "Emergency stop kills owned processes"],
  },
  {
    step: "04",
    title: "Act & speak",
    color: "#22d3ee",
    items: ["49 tools: Windows, files, web, media", "Answers stream with citations", "Kokoro / Edge neural / OpenAI TTS", "Barge-in stops speech in ~0.2 s"],
  },
];

const PROVIDERS = [
  { name: "Ollama", tag: "local", desc: "sammi-qwen2.5:3b · qwen2.5vl:3b · nomic-embed-text" },
  { name: "llama.cpp", tag: "local", desc: "Managed llama-server · key-protected · localhost-only" },
  { name: "Gemini", tag: "cloud", desc: "Your key · dynamic model registry" },
  { name: "OpenAI", tag: "cloud", desc: "Your key · chat, vision, voice, images" },
  { name: "Anthropic Claude", tag: "cloud", desc: "Your key · text, vision and tools" },
];

const SERVICES = [
  ["Service orchestrator", "Starts, health-checks and restarts Ollama, llama.cpp, Whisper, image engines and the phone API — and stops only what it owns."],
  ["Thermal & RAM hold", "Unloads its own model on heat or memory pressure, then waits with hysteresis instead of reload-thrashing."],
  ["Markdown memory vault", "Obsidian-compatible notes, preferences and drafts with hybrid semantic + keyword search."],
  ["Companion API", "HTTPS on port 47826, pinned certificate, per-device tokens, approvals from the phone."],
];

export function Architecture() {
  return (
    <section id="architecture" className="relative py-20 lg:py-28" aria-labelledby="arch-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="arch-title"
          eyebrow="Architecture"
          title={
            <>
              From your voice to your desktop, <span className="text-gradient">with a gate in between.</span>
            </>
          }
          body="An Electron + TypeScript main process orchestrates local speech, a provider router, a validated tool registry and the approval gate. Everything runs on your PC; cloud providers are opt-in, with your own keys."
        />

        <div className="mt-14 grid grid-cols-1 gap-3 lg:grid-cols-4">
          {PIPELINE.map((p, i) => (
            <Reveal key={p.step} delay={i * 0.06} className="relative">
              <div className="glass h-full rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs" style={{ color: p.color }}>
                    {p.step}
                  </span>
                  <span className="h-2 w-2 rounded-full" style={{ background: p.color, boxShadow: `0 0 12px ${p.color}` }} />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">{p.title}</h3>
                <ul className="mt-3 space-y-2">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-2 text-[13px] leading-snug text-ink-soft">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full" style={{ background: p.color }} />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
              {i < PIPELINE.length - 1 && (
                <>
                  <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-void p-0.5 text-ink-mute lg:block" aria-hidden />
                  <ArrowDown className="mx-auto my-1 h-4 w-4 text-ink-mute lg:hidden" aria-hidden />
                </>
              )}
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.15fr]">
          <Reveal className="glass rounded-2xl p-5 sm:p-6">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-accent-soft">PROVIDER ROUTER</h3>
            <ul className="mt-4 space-y-2.5">
              {PROVIDERS.map((p) => (
                <li key={p.name} className="flex items-center gap-3 rounded-xl border border-line bg-abyss/50 px-3.5 py-2.5">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase ${p.tag === "local" ? "bg-emerald/12 text-emerald" : "bg-cyan/10 text-cyan"}`}
                  >
                    {p.tag}
                  </span>
                  <span className="text-sm font-semibold text-white">{p.name}</span>
                  <span className="ml-auto hidden text-right text-xs text-ink-mute sm:block">{p.desc}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-mute">
              Offline routing only ever picks a local provider. In Hybrid, PC control stays local and the cloud handles web research — falling
              back to local the moment the internet drops.
            </p>
          </Reveal>

          <Reveal delay={0.06} className="glass rounded-2xl p-5 sm:p-6">
            <h3 className="font-mono text-[11px] tracking-[0.22em] text-cyan">ALWAYS-ON SERVICES</h3>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SERVICES.map(([t, d]) => (
                <div key={t} className="rounded-xl border border-line bg-abyss/50 p-3.5">
                  <dt className="text-sm font-semibold text-white">{t}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-ink-soft">{d}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <figure className="glass overflow-hidden rounded-3xl p-2 sm:p-3">
            <Image
              src="/screens/hud-overview.png"
              alt="The S.A.M.M.I. desktop HUD: activity and citations log, the neural core in Hybrid mode, and live telemetry"
              width={1360}
              height={840}
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="h-auto w-full rounded-2xl"
            />
            <figcaption className="px-3 pb-2 pt-3 text-center text-xs text-ink-mute">
              The real desktop HUD (v4.7): activity &amp; citations, the neural core, and live telemetry.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
