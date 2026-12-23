"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function CopyButton({ text, label = "Copy", className = "" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          toast.error("Couldn't access the clipboard.");
        }
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-xs text-ink-soft transition hover:border-line-strong hover:text-white ${className}`}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export function CodeBlock({ code, className = "" }: { code: string; className?: string }) {
  return (
    <div className={`group relative rounded-xl border border-line bg-abyss/90 ${className}`}>
      <pre className="scrollbar-thin overflow-x-auto px-4 py-3.5 pr-24 font-mono text-[13px] leading-relaxed text-ink-soft">
        <code>
          {code.split("\n").map((line, i) => (
            <span key={i} className="block">
              {line.startsWith("#") ? (
                <span className="text-ink-mute">{line}</span>
              ) : (
                <>
                  <span className="select-none text-periwinkle/70">› </span>
                  {line}
                </>
              )}
            </span>
          ))}
        </code>
      </pre>
      <CopyButton text={code.split("\n").filter((l) => !l.startsWith("#")).join("\n")} className="absolute right-2.5 top-2.5 bg-surface/90" />
    </div>
  );
}
