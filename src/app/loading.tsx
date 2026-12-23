import { Emblem } from "@/components/brand/Emblem";

export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-4">
      <Emblem size={56} />
      <p className="font-mono text-xs tracking-[0.3em] text-accent-soft">LOADING…</p>
      <span className="sr-only">Loading S.A.M.M.I. (Sophisticated Adaptive Multimodal Machine Intelligence)</span>
    </div>
  );
}
