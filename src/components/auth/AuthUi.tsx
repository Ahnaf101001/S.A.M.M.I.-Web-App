"use client";

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function GoogleGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.68 3.7 14.55 2.75 12 2.75 6.9 2.75 2.75 6.9 2.75 12S6.9 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.61-.07-1.07-.15-1.53-.13.15-.25.28-.38.42Z" />
    </svg>
  );
}

export function GitHubGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 2.25a9.75 9.75 0 0 0-3.08 19c.49.09.67-.21.67-.47v-1.66c-2.71.59-3.28-1.31-3.28-1.31-.44-1.13-1.08-1.43-1.08-1.43-.89-.6.07-.59.07-.59.98.07 1.5 1.01 1.5 1.01.87 1.49 2.29 1.06 2.85.81.09-.63.34-1.06.62-1.3-2.17-.25-4.44-1.08-4.44-4.82 0-1.07.38-1.94 1.01-2.62-.1-.25-.44-1.24.1-2.58 0 0 .82-.26 2.68 1a9.3 9.3 0 0 1 4.88 0c1.86-1.26 2.68-1 2.68-1 .54 1.34.2 2.33.1 2.58.63.68 1.01 1.55 1.01 2.62 0 3.75-2.28 4.57-4.45 4.81.35.3.66.9.66 1.81v2.68c0 .26.18.57.67.47A9.75 9.75 0 0 0 12 2.25Z" />
    </svg>
  );
}

/** Bold page heading above the card, as in the reference sign-in UI. */
export function AuthShell({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[26.5rem] flex-col justify-center px-4 py-10 sm:py-14">
      {aside}
      <p className="mb-1.5 text-xs font-medium leading-snug text-accent-soft">
        S.A.M.M.I. <span className="text-ink-mute">(Sophisticated Adaptive Multimodal Machine Intelligence)</span>
      </p>
      <h1 className="mb-5 font-display text-[2.15rem] font-bold tracking-tight text-white">{title}</h1>
      <div className="rounded-[1.35rem] border border-line bg-surface/95 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur sm:p-7">{children}</div>
    </div>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: ReactNode };

export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField({ label, error, hint, id, ...props }, ref) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className="field"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-err`} className="mt-1.5 text-xs text-rose" role="alert">
          {error}
        </p>
      ) : (
        hint
      )}
    </div>
  );
});

export function PasswordField({ label, error, hint, id, ...props }: FieldProps) {
  const [show, setShow] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={show ? "text" : "password"}
          className="field pr-12"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-err` : undefined}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition hover:bg-white/5 hover:text-white"
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          aria-controls={inputId}
        >
          {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
        </button>
      </div>
      {error ? (
        <p id={`${inputId}-err`} className="mt-1.5 text-xs text-rose" role="alert">
          {error}
        </p>
      ) : (
        hint
      )}
    </div>
  );
}

export function SubmitButton({ loading, children, disabled }: { loading: boolean; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="submit" className="btn btn-primary w-full py-3.5" disabled={loading || disabled} aria-busy={loading}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4" role="separator" aria-label="or">
      <span className="h-px flex-1 bg-line-strong" />
      <span className="text-sm text-ink-soft">or</span>
      <span className="h-px flex-1 bg-line-strong" />
    </div>
  );
}

export function scorePassword(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length < 8) s = Math.min(s, 1);
  const score = Math.min(4, s) as 0 | 1 | 2 | 3 | 4;
  const table = [
    { label: "Too short", color: "#fb7185" },
    { label: "Weak", color: "#fb7185" },
    { label: "Fair", color: "#fbbf24" },
    { label: "Good", color: "#22d3ee" },
    { label: "Strong", color: "#34d399" },
  ];
  return { score, ...table[score] };
}

export function StrengthMeter({ password }: { password: string }) {
  if (!password) return <p className="mt-1.5 text-xs text-ink-mute">At least 8 characters. Mix cases, numbers and symbols.</p>;
  const { score, label, color } = scorePassword(password);
  return (
    <div className="mt-2" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className="h-1 rounded-full transition-colors" style={{ background: i <= score ? color : "rgb(255 255 255 / 0.08)" }} />
        ))}
      </div>
      <p className="mt-1.5 text-xs" style={{ color }}>
        Password strength: {label}
      </p>
    </div>
  );
}
