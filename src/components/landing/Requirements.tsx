import Link from "next/link";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { CodeBlock } from "@/components/ui/CopyButton";
import { QUICK_START, REQUIREMENTS, VRAM_TIERS } from "@/data/site";
import { DownloadCta } from "./DownloadCta";

export function Requirements() {
  return (
    <section id="requirements" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="req-title">
      <SectionHeading
        id="req-title"
        eyebrow="System requirements & quick start"
        title={
          <>
            Runs on the laptop <span className="text-gradient">you already have.</span>
          </>
        }
        body="No GPU required. With a 4 GB NVIDIA card, chat, voice, vision and local image generation all run on-device."
      />

      <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Reveal className="glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="sr-only">S.A.M.M.I. hardware requirements</caption>
              <thead>
                <tr className="border-b border-line text-[11px] uppercase tracking-[0.16em] text-ink-mute">
                  <th scope="col" className="px-5 py-4 font-semibold"> </th>
                  <th scope="col" className="px-5 py-4 font-semibold">Minimum</th>
                  <th scope="col" className="px-5 py-4 font-semibold text-periwinkle-soft">Recommended</th>
                </tr>
              </thead>
              <tbody>
                {REQUIREMENTS.map((r) => (
                  <tr key={r.item} className="border-b border-line/60 last:border-0">
                    <th scope="row" className="px-5 py-3.5 font-semibold text-white">{r.item}</th>
                    <td className="px-5 py-3.5 text-ink-soft">{r.min}</td>
                    <td className="px-5 py-3.5 text-ink-soft">{r.rec}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line bg-abyss/40 px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute">Which local model fits?</p>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {VRAM_TIERS.map((t) => (
                <li key={t.vram} className="rounded-xl border border-line bg-surface/60 px-3 py-2.5">
                  <p className="font-mono text-xs text-cyan">{t.vram}</p>
                  <p className="mt-0.5 text-[13px] text-ink-soft">{t.chat}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <ol className="space-y-4">
            {QUICK_START.map((s, i) => (
              <li key={s.title} className="glass relative rounded-3xl p-5 sm:p-6">
                <div className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-periwinkle/15 font-display text-sm font-bold text-periwinkle-soft ring-1 ring-periwinkle/30">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold text-white">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{s.body}</p>
                    {s.code && <CodeBlock code={s.code} className="mt-3" />}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <DownloadCta label="Get S.A.M.M.I." />
            <Link href="/docs#installation" className="link text-sm">
              Read the full installation guide
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
