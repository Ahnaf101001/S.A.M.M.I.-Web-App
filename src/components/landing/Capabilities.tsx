import { Activity, Eye, Lock, Mic, ShieldCheck, Smartphone, Wrench } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { TOOL_CATEGORIES, TOOL_COUNT } from "@/data/tools";

const VOICE_SAMPLES = [
  { lang: "EN", text: "Hey Sammi, how is my PC doing?" },
  { lang: "বাংলা", text: "হেই সামি, ক্যালকুলেটর খোলো" },
  { lang: "Banglish", text: "ajke weather kemon?" },
];

function Card({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal delay={delay} className={`glass group relative overflow-hidden rounded-3xl p-6 transition hover:border-line-strong sm:p-7 ${className}`}>
      {children}
    </Reveal>
  );
}

function IconBadge({ icon: Icon, color }: { icon: typeof Mic; color: string }) {
  return (
    <span className="inline-grid h-11 w-11 place-items-center rounded-xl border" style={{ borderColor: `${color}55`, background: `${color}14`, color }}>
      <Icon className="h-5 w-5" />
    </span>
  );
}

export function Capabilities() {
  return (
    <section id="capabilities" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="cap-title">
      <SectionHeading
        id="cap-title"
        eyebrow="Capabilities"
        title={
          <>
            One assistant. <span className="text-gradient">Every way you work.</span>
          </>
        }
        body="Voice, vision, real PC control and a memory that lives in plain Markdown on your own disk — tuned to run well on a 4 GB laptop GPU."
      />

      <div className="mt-14 grid grid-cols-1 auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-6">
        {/* Voice */}
        <Card className="md:col-span-4">
          <div className="flex items-start justify-between gap-4">
            <IconBadge icon={Mic} color="#34d399" />
            <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] text-ink-mute">Whisper · Kokoro · Edge neural</span>
          </div>
          <h3 className="mt-5 font-display text-xl font-bold text-white">Voice in English, বাংলা &amp; Banglish</h3>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
            Push-to-talk or the “Hey Sammi” wake word, barge-in within ~0.2 s, and automatic language detection per request. Low-confidence
            transcripts go back to you for review instead of being acted on.
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {VOICE_SAMPLES.map((s) => (
              <li key={s.lang} className="rounded-xl border border-line bg-abyss/60 px-3 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald">{s.lang}</span>
                <p className="mt-1 text-[13px] text-ink-soft">“{s.text}”</p>
              </li>
            ))}
          </ul>
        </Card>

        {/* Vision */}
        <Card className="md:col-span-2" delay={0.05}>
          <IconBadge icon={Eye} color="#22d3ee" />
          <h3 className="mt-5 font-display text-xl font-bold text-white">Screen &amp; camera vision</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            “What’s this error on my screen?” Sammy captures the window, reads it with a local vision model (qwen2.5vl) and walks you
            through the fix. Hold a page up to the webcam and it reads that too.
          </p>
        </Card>

        {/* Tools */}
        <Card className="md:col-span-3" delay={0.05}>
          <div className="flex items-center justify-between">
            <IconBadge icon={Wrench} color="#fbbf24" />
            <span className="font-display text-5xl font-bold text-white/90">{TOOL_COUNT}</span>
          </div>
          <h3 className="mt-5 font-display text-xl font-bold text-white">Built-in PC automation tools</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Apps and windows, volume and brightness, diagnostics, event logs, services, git, shell, web research with citations, reminders,
            image &amp; video creation — chained automatically by the planner.
          </p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {TOOL_CATEGORIES.map((c) => (
              <li key={c.id} className="rounded-full border border-line bg-abyss/60 px-2.5 py-1 text-[11.5px] text-ink-soft">
                {c.title} <span className="text-ink-mute">· {c.tools.length}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Local-first */}
        <Card className="md:col-span-3" delay={0.1}>
          <IconBadge icon={Lock} color="#8b7cf8" />
          <h3 className="mt-5 font-display text-xl font-bold text-white">Local-first privacy, tuned for 4 GB VRAM</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            qwen2.5:3b on Ollama or S.A.M.M.I.’s own llama.cpp server: 37/37 layers on the GPU, 2.3 GB VRAM, 74–78 tokens/s on an RTX 3050 Ti
            laptop. Offline mode makes zero cloud calls; API keys are DPAPI-encrypted.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["37/37", "GPU layers"],
              ["2.3 GB", "VRAM"],
              ["~76", "tok/s"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-line bg-abyss/60 py-2.5">
                <p className="font-mono text-sm font-semibold text-periwinkle-soft">{v}</p>
                <p className="text-[11px] text-ink-mute">{l}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Watchdog */}
        <Card className="md:col-span-2" delay={0.05}>
          <IconBadge icon={Activity} color="#fb923c" />
          <h3 className="mt-5 font-display text-xl font-bold text-white">Watchdog protection</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Thermal and RAM watchdogs with hysteresis, a self-healing service orchestrator, and a global emergency stop on{" "}
            <span className="kbd">Ctrl+Alt+Shift+X</span> that halts everything in one keystroke.
          </p>
        </Card>

        {/* Safety */}
        <Card className="md:col-span-2" delay={0.1}>
          <IconBadge icon={ShieldCheck} color="#fb7185" />
          <h3 className="mt-5 font-display text-xl font-bold text-white">Human-in-the-loop gate</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Destructive actions — closing apps, mutating shell commands, moving files, sending email — always pause for your yes. Silence for
            90 s means no. The gate can’t be switched off.
          </p>
        </Card>

        {/* Android */}
        <Card className="md:col-span-2" delay={0.15}>
          <IconBadge icon={Smartphone} color="#2dd4bf" />
          <h3 className="mt-5 font-display text-xl font-bold text-white">Encrypted Android companion</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Pair by QR or PIN; traffic is HTTPS pinned to your PC’s own certificate, with per-device revoke. Chat, approve actions and create
            images from your phone — or go standalone with your own key.
          </p>
        </Card>
      </div>
    </section>
  );
}
