"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  return (
    <div role="alert" className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Emblem size={64} animated={false} />
      <p className="mt-6 font-mono text-xs tracking-[0.3em] text-orange">SYSTEM FAULT</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-white">Something went wrong.</h1>
      <p className="mt-2 text-ink-soft">This page hit an unexpected error. Try again, or head back home.</p>
      {digest && <p className="mt-2 font-mono text-[11px] text-ink-mute">Ref: {digest}</p>}
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={() => retry()} className="btn btn-primary">
          Try again
        </button>
        <Link href="/" className="btn btn-secondary">
          Back home
        </Link>
      </div>
    </div>
  );
}
