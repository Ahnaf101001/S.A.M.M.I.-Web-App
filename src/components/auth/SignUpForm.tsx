"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, MailCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { authErrorMessage, safeRedirect } from "@/lib/auth-errors";
import { AuthShell, OrDivider, PasswordField, StrengthMeter, SubmitButton, TextField, scorePassword } from "./AuthUi";
import { AccountLinkNotice, OAuthButtons } from "./OAuthButtons";
import { FirebaseSetupBanner } from "./FirebaseSetupBanner";

const RESEND_COOLDOWN = 60;

export function SignUpForm() {
  const { user, loading: authLoading, signUpWithEmail, configured, resendVerification, refreshUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));
  const signinHref = params.get("redirect") ? `/signin?redirect=${encodeURIComponent(redirect)}` : "/signin";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [checking, setChecking] = useState(false);
  const creatingAccount = useRef(false);
  const navigated = useRef(false);

  // Visiting /signup while signed in (or after Google/GitHub) → continue.
  useEffect(() => {
    if (!authLoading && user && !creatingAccount.current && !navigated.current) {
      navigated.current = true;
      router.replace(redirect);
    }
  }, [authLoading, user, redirect, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    else if (scorePassword(form.password).score < 2) next.password = "Too easy to guess — add numbers, symbols or length.";
    if (form.confirm !== form.password) next.confirm = "Passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!configured) {
      toast.error("Firebase isn't configured yet. Add your keys to .env.local, or use local preview mode.");
      return;
    }
    setSubmitting(true);
    creatingAccount.current = true;
    try {
      await signUpWithEmail(form.name, form.email, form.password);
      setCreated(form.email.trim());
      setCooldown(RESEND_COOLDOWN);
      toast.success("Account created. Check your inbox to verify your email.");
    } catch (err) {
      creatingAccount.current = false;
      toast.error(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    try {
      await resendVerification();
      setCooldown(RESEND_COOLDOWN);
      toast.success("Verification email sent again.");
    } catch (err) {
      toast.error(authErrorMessage(err));
    }
  };

  const checkVerified = async () => {
    setChecking(true);
    try {
      await refreshUser();
    } finally {
      setChecking(false);
    }
  };

  if (created) {
    const verified = !!user?.verified;
    return (
      <AuthShell title="Verify your email">
        <div className="space-y-5" aria-live="polite">
          <div className="flex gap-3 rounded-xl border border-periwinkle/30 bg-periwinkle/[0.07] p-4 text-sm leading-relaxed text-ink-soft">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-periwinkle-soft" />
            <p>
              We sent a verification link to <span className="font-semibold text-white">{created}</span>. Open it to confirm your account, then come
              back here.
            </p>
          </div>

          {verified ? (
            <p className="rounded-xl border border-emerald/30 bg-emerald/[0.07] px-4 py-3 text-sm text-emerald">Email verified. You&apos;re all set.</p>
          ) : (
            <button type="button" onClick={checkVerified} className="btn btn-secondary w-full py-3" disabled={checking}>
              {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} I&apos;ve verified — check again
            </button>
          )}

          <button type="button" onClick={() => router.push(redirect)} className="btn btn-primary w-full py-3.5">
            Continue to {redirect === "/download" ? "downloads" : "S.A.M.M.I."}
          </button>

          {!verified && (
            <p className="text-center text-sm text-ink-soft">
              Didn&apos;t get it?{" "}
              <button type="button" onClick={resend} disabled={cooldown > 0} className="link disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60">
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend verification email"}
              </button>
            </p>
          )}
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create an account">
      <FirebaseSetupBanner />
      <AccountLinkNotice />
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="Full Name" name="name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <TextField label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} />
        <PasswordField
          label="Password"
          name="new-password"
          autoComplete="new-password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint={<StrengthMeter password={form.password} />}
        />
        <PasswordField label="Confirm Password" name="confirm-password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
        <SubmitButton loading={submitting}>Create account</SubmitButton>
        <p className="text-xs leading-relaxed text-ink-mute">We&apos;ll email you a link to verify your address.</p>
      </form>

      <OrDivider />
      <OAuthButtons onSuccess={() => undefined} disabled={submitting} />

      <p className="mt-6 text-sm text-ink">
        Already have an account?{" "}
        <Link href={signinHref} className="link">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
