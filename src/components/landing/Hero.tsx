import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { BRAND, STATS, VERSIONS } from "@/data/site";
import { NeuralCore } from "./NeuralCore";
import { DownloadCta } from "./DownloadCta";
import { Reveal } from "@/components/ui/Reveal";

export function Hero() {
  return (
    <section id="overview" className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="mx-auto grid grid-cols-1 max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1.08fr_1fr] lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
        <Reveal className="relative z-10 text-center lg:text-left">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{BRAND.full}</span>
          </span>
          <h1 id="hero-title" className="mt-6 font-display text-[2.6rem] font-bold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[4.1rem]">
            Your PC,{" "}
            <span className="text-gradient">on speaking terms.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg lg:mx-0">
            <strong className="font-semibold text-white">S.A.M.M.I. (Sophisticated Adaptive Multimodal Machine Intelligence)</strong> —{" "}
            <em className="not-italic text-white">“Sammy”</em> — is a local-first voice &amp; desktop AI for Windows. It listens in
            English, বাংলা and Banglish, sees your screen, runs 49 built-in PC tools on a local Ollama model, and never does anything
            destructive without your yes.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <DownloadCta />
            <Link href="/#architecture" className="btn btn-secondary px-6 py-3.5 text-[15px]">
              Explore Architecture <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-ink-mute lg:justify-start">
            <span className="font-mono">v{VERSIONS.desktop} · Windows 10/11 x64</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" /> Free · no subscription · works offline
            </span>
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="glass rounded-2xl px-4 py-3.5 text-left">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-bold text-white">{s.value}</dd>
                <dd className="mt-0.5 text-[11.5px] leading-snug text-ink-mute">{s.label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-none">
          <div className="absolute inset-[12%] rounded-full bg-accent/20 blur-3xl" aria-hidden />
          <NeuralCore />
        </div>
      </div>
    </section>
  );
}
