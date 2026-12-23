import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Emblem size={64} />
      <p className="mt-6 font-mono text-xs tracking-[0.3em] text-orange">404 · ROUTE NOT FOUND</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-white">Sammy couldn&apos;t find that page.</h1>
      <p className="mt-2 text-ink-soft">The link may be old, or the page moved.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-primary">
          Back home
        </Link>
        <Link href="/docs" className="btn btn-secondary">
          Open docs
        </Link>
      </div>
    </div>
  );
}
