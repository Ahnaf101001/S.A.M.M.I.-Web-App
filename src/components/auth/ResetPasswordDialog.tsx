"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MailCheck, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { authErrorCode, authErrorMessage } from "@/lib/auth-errors";
import { SubmitButton, TextField } from "./AuthUi";

/** "Forgot password?" modal using sendPasswordResetEmail. Built on the native <dialog> element. */
export function ResetPasswordDialog({ open, initialEmail, onClose }: { open: boolean; initialEmail: string; onClose: () => void }) {
  const { resetPassword, configured } = useAuth();
  const ref = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Sync the form with the sign-in field each time the dialog opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setEmail(initialEmail);
      setError(null);
      setSentTo(null);
    }
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter the email address you signed up with.");
      return;
    }
    if (!configured) {
      setError("Firebase isn't configured yet, so reset emails can't be sent.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await resetPassword(email);
      setSentTo(email.trim());
    } catch (err) {
      // Don't reveal whether an account exists for this email.
      if (authErrorCode(err) === "auth/user-not-found") setSentTo(email.trim());
      else setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="reset-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[1.35rem] border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="reset-title" className="font-display text-xl font-bold text-white">
            Reset your password
          </h2>
          <button type="button" onClick={onClose} className="-mr-2 -mt-1 grid h-8 w-8 place-items-center rounded-lg text-ink-mute hover:bg-white/5 hover:text-white" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        {sentTo ? (
          <div className="mt-5 space-y-4" role="status">
            <div className="flex gap-3 rounded-xl border border-emerald/30 bg-emerald/[0.07] p-4 text-sm leading-relaxed text-ink-soft">
              <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald" />
              <p>
                If an account exists for <span className="font-semibold text-white">{sentTo}</span>, a reset link is on its way. Check your inbox (and spam folder).
              </p>
            </div>
            <button type="button" onClick={onClose} className="btn btn-primary w-full py-3">
              Back to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-2 space-y-5" noValidate>
            <p className="text-sm leading-relaxed text-ink-soft">Enter your account email and we&apos;ll send you a secure link to choose a new password.</p>
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
              autoFocus
            />
            <SubmitButton loading={loading}>Send reset link</SubmitButton>
          </form>
        )}
      </div>
    </dialog>
  );
}
