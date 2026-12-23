"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

/** Routes signed-in users straight to /download, everyone else through sign-in first. */
export function DownloadCta({ className = "", label = "Download S.A.M.M.I. for Windows" }: { className?: string; label?: string }) {
  const { user } = useAuth();
  const href = user ? "/download" : "/signin?redirect=/download";
  return (
    <Link href={href} className={`btn btn-primary px-6 py-3.5 text-[15px] ${className}`}>
      <WindowsGlyph className="h-4 w-4" />
      {label}
      <Download className="h-4 w-4 opacity-70" />
    </Link>
  );
}

export function WindowsGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M3 5.1 10.4 4v7.2H3V5.1Zm0 13.8 7.4 1.1v-7.1H3v6Zm8.3 1.2L21 21.5v-8.6h-9.7v7.2ZM11.3 3.9v7.3H21V2.5l-9.7 1.4Z" />
    </svg>
  );
}
