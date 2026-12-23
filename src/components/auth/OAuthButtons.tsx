"use client";

import { useState } from "react";
import { Link2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { PROVIDER_LABEL, useAuth, type OAuthProviderId } from "@/lib/auth-context";
import { authErrorCode, authErrorMessage, SILENT_CODES } from "@/lib/auth-errors";
import { GitHubGlyph, GoogleGlyph } from "./AuthUi";

export function OAuthButtons({ onSuccess, disabled }: { onSuccess: () => void; disabled?: boolean }) {
  const { signInWithProvider, configured } = useAuth();
  const [busy, setBusy] = useState<OAuthProviderId | null>(null);

  const run = async (id: OAuthProviderId) => {
    if (!configured) {
      toast.error("Firebase isn't configured yet — add your keys to .env.local to enable Google and GitHub sign-in.");
      return;
    }
    setBusy(id);
    try {
      const ok = await signInWithProvider(id);
      if (ok) {
        toast.success(`Signed in with ${PROVIDER_LABEL[id]}.`);
        onSuccess();
      }
    } catch (err) {
      const code = authErrorCode(err);
      if (code && SILENT_CODES.has(code)) {
        toast.message(`${PROVIDER_LABEL[id]} sign-in was cancelled.`);
      } else {
        toast.error(authErrorMessage(err));
      }
    } finally {
      setBusy(null);
    }
  };

  const base = "btn w-full bg-raised/90 py-3.5 text-[15px] text-white hover:bg-raised border border-transparent hover:border-line-strong";
  return (
    <div className="grid grid-cols-2 gap-3">
      <button type="button" className={base} onClick={() => run("google")} disabled={disabled || busy !== null} aria-busy={busy === "google"}>
        {busy === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleGlyph className="h-[18px] w-[18px]" />}
        Google
      </button>
      <button type="button" className={base} onClick={() => run("github")} disabled={disabled || busy !== null} aria-busy={busy === "github"}>
        {busy === "github" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitHubGlyph className="h-[18px] w-[18px]" />}
        GitHub
      </button>
    </div>
  );
}

/** Shown after auth/account-exists-with-different-credential. */
export function AccountLinkNotice() {
  const { pendingLink, clearPendingLink } = useAuth();
  if (!pendingLink) return null;
  const attempted = PROVIDER_LABEL[pendingLink.attempted];
  const other = pendingLink.attempted === "google" ? "GitHub" : "Google";
  return (
    <div className="mb-5 flex gap-3 rounded-xl border border-amber/35 bg-amber/[0.07] p-3.5 text-[13px] leading-relaxed text-ink-soft" role="status">
      <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
      <p className="flex-1">
        {pendingLink.email ? (
          <>
            <span className="font-semibold text-white">{pendingLink.email}</span> already has an account
          </>
        ) : (
          "An account with this email already exists"
        )}{" "}
        that uses a different sign-in method. Sign in with your email &amp; password or with {other}, and we&apos;ll link {attempted} to it
        automatically.
      </p>
      <button type="button" onClick={clearPendingLink} className="h-6 w-6 shrink-0 rounded-md text-ink-mute hover:text-white" aria-label="Dismiss">
        <X className="mx-auto h-4 w-4" />
      </button>
    </div>
  );
}
