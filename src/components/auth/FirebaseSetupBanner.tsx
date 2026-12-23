"use client";

import { useState } from "react";
import { ChevronDown, FlaskConical, KeyRound } from "lucide-react";
import { MISSING_FIREBASE_KEYS } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

/** Explains how to connect Firebase when the NEXT_PUBLIC_FIREBASE_* keys are empty. */
export function FirebaseSetupBanner({ onPreview }: { onPreview?: () => void }) {
  const { configured, previewAvailable, startPreview } = useAuth();
  const [open, setOpen] = useState(false);
  if (configured) return null;

  return (
    <div className="mb-6 rounded-2xl border border-cyan/30 bg-cyan/[0.06] p-4 text-[13px] leading-relaxed text-ink-soft" role="note">
      <div className="flex gap-3">
        <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">Firebase isn&apos;t connected yet</p>
          <p className="mt-1">
            Add your web-app keys to <code className="code-inline">.env.local</code> and restart <code className="code-inline">npm run dev</code> to turn on Email,
            Google and GitHub sign-in.
          </p>
          <button type="button" onClick={() => setOpen((o) => !o)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan hover:text-white" aria-expanded={open}>
            Setup steps <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="mt-3 space-y-2 text-xs">
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  Firebase console → <span className="text-white">Add project</span> → Project settings → <span className="text-white">Your apps</span> → Web app.
                </li>
                <li>
                  Authentication → Sign-in method: enable <span className="text-white">Email/Password</span>, <span className="text-white">Google</span> and{" "}
                  <span className="text-white">GitHub</span> (GitHub needs an OAuth app; paste its callback URL from Firebase).
                </li>
                <li>Copy the config values into these keys:</li>
              </ol>
              <pre className="scrollbar-thin overflow-x-auto rounded-lg border border-line bg-abyss/80 p-2.5 font-mono text-[11px] text-ink-soft">
                {MISSING_FIREBASE_KEYS.map((k) => `${k}=`).join("\n")}
              </pre>
            </div>
          )}
          {previewAvailable && (
            <button
              type="button"
              onClick={() => {
                startPreview();
                onPreview?.();
              }}
              className="btn btn-secondary mt-3 w-full py-2.5 text-[13px]"
            >
              <FlaskConical className="h-4 w-4 text-cyan" /> Continue in local preview mode
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
