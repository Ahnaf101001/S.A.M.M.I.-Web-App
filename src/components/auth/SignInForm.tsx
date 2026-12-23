"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { authErrorMessage, safeRedirect } from "@/lib/auth-errors";
import { AuthShell, OrDivider, PasswordField, SubmitButton, TextField } from "./AuthUi";
import { AccountLinkNotice, OAuthButtons } from "./OAuthButtons";
import { FirebaseSetupBanner } from "./FirebaseSetupBanner";
import { ResetPasswordDialog } from "./ResetPasswordDialog";

export function SignInForm() {
  const { user, loading: authLoading, signInWithEmail, configured, refreshUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));
  const signupHref = params.get("redirect") ? `/signup?redirect=${encodeURIComponent(redirect)}` : "/signup";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const navigated = useRef(false);

  // Already signed in (or just signed in): continue to where the user was going.
  useEffect(() => {
    if (!authLoading && user && !navigated.current) {
      navigated.current = true;
      router.replace(redirect);
    }
  }, [authLoading, user, redirect, router]);

  // Returning from the verification email link.
  useEffect(() => {
    if (params.get("verified") === "1") {
      toast.success("Email verified — thanks! Sign in to continue.");
      void refreshUser();
    }
  }, [params, refreshUser]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    if (!configured) {
      toast.error("Firebase isn't configured yet. Add your keys to .env.local, or use local preview mode.");
      return;
    }
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      toast.success("Welcome back.");
    } catch (err) {
      toast.error(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Sign in">
      <FirebaseSetupBanner />
      <AccountLinkNotice />
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div>
          <button type="button" onClick={() => setResetOpen(true)} className="link text-sm">
            Forgot password?
          </button>
        </div>
        <SubmitButton loading={submitting}>Sign in</SubmitButton>
      </form>

      <OrDivider />
      <OAuthButtons onSuccess={() => undefined} disabled={submitting} />

      <p className="mt-6 text-sm text-ink">
        New here?{" "}
        <Link href={signupHref} className="link">
          Create an account
        </Link>
      </p>

      <ResetPasswordDialog open={resetOpen} initialEmail={email} onClose={() => setResetOpen(false)} />
    </AuthShell>
  );
}
