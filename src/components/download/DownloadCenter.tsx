"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  FileArchive,
  FileText,
  FlaskConical,
  HardDrive,
  Loader2,
  MailWarning,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { authErrorMessage } from "@/lib/auth-errors";
import { formatBytes, getRelease, type ReleaseId, type ReleaseItem } from "@/data/releases";
import { OLLAMA_MODELS, VERSIONS } from "@/data/site";
import { CodeBlock, CopyButton } from "@/components/ui/CopyButton";
import { WindowsGlyph } from "@/components/landing/DownloadCta";

const ROUTE_ERRORS: Record<string, string> = {
  unauthenticated: "Your session expired. Sign in again to download.",
  unverified: "Verify your email address before downloading.",
  misconfigured: "Downloads are unavailable: Firebase isn't configured on the server.",
  "missing-file": "That file isn't on this machine. Run `npm run releases` or check SAMMI_ROOT.",
  "not-found": "Unknown download.",
  "use-download-page": "Use the buttons on this page to download.",
};

const releaseDate = VERSIONS.releaseDate ? new Date(VERSIONS.releaseDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : null;

/** POSTs the ID token in a form so the browser handles the file as a normal download. */
async function startDownload(item: ReleaseItem, getIdToken: () => Promise<string | null>) {
  const token = await getIdToken();
  const form = document.createElement("form");
  form.method = "POST";
  form.action = `/api/download/${item.id}`;
  form.style.display = "none";
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "token";
  input.value = token ?? "";
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  form.remove();
}

function useDownloader() {
  const { getIdToken } = useAuth();
  const [busy, setBusy] = useState<ReleaseId | null>(null);
  const run = async (item: ReleaseItem | undefined) => {
    if (!item?.available) {
      toast.error("This file isn't available in this build.");
      return;
    }
    setBusy(item.id);
    try {
      await startDownload(item, getIdToken);
      toast.success(`Downloading ${item.fileName} (${formatBytes(item.size)})`);
    } catch (err) {
      toast.error(authErrorMessage(err));
    } finally {
      window.setTimeout(() => setBusy(null), 1500);
    }
  };
  return { busy, run };
}

function Checksum({ item }: { item: ReleaseItem }) {
  if (!item.sha256) return null;
  return (
    <div className="mt-4 rounded-xl border border-line bg-abyss/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">SHA-256</span>
        <CopyButton text={item.sha256} label="Copy hash" />
      </div>
      <p className="mt-1.5 break-all font-mono text-[11.5px] leading-relaxed text-ink-soft">{item.sha256}</p>
    </div>
  );
}

function SecondaryCard({
  icon: Icon,
  color,
  title,
  meta,
  body,
  item,
  busy,
  onDownload,
  children,
}: {
  icon: typeof Smartphone;
  color: string;
  title: string;
  meta: string;
  body: string;
  item: ReleaseItem | undefined;
  busy: boolean;
  onDownload: () => void;
  children?: React.ReactNode;
}) {
  return (
    <article className="glass flex flex-col rounded-3xl p-6">
      <span className="inline-grid h-11 w-11 place-items-center rounded-xl border" style={{ borderColor: `${color}55`, background: `${color}14`, color }}>
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-bold text-white">{title}</h3>
      <p className="mt-0.5 font-mono text-xs text-ink-mute">{meta}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{body}</p>
      {children}
      {item && <Checksum item={item} />}
      <button type="button" onClick={onDownload} disabled={!item?.available || busy} className="btn btn-secondary mt-4 w-full py-3">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {item?.available ? `Download ${formatBytes(item.size)}` : "Not available"}
      </button>
    </article>
  );
}

const CHECKLIST = [
  { id: "smartscreen", title: "Run the installer", body: 'Windows SmartScreen may show "Windows protected your PC" — the installer isn\'t code-signed yet. Click More info → Run anyway. No admin rights needed.' },
  { id: "verify", title: "Verify the checksum (optional)", body: "In PowerShell: Get-FileHash .\\SAMMI-Setup-" + VERSIONS.desktop + ".exe -Algorithm SHA256 — it should match the hash above." },
  { id: "ollama", title: "Install Ollama & pull the models", body: "Needed for Offline mode and the free local brain. S.A.M.M.I. starts Ollama by itself afterwards." },
  { id: "wizard", title: "Complete the first-run wizard", body: "Choose the brain, network mode (Hybrid Auto recommended) and thermal mode (Cool for hot laptops)." },
  { id: "permissions", title: "Allow microphone & camera", body: "Settings → Privacy & security → Microphone / Camera → let desktop apps access them." },
  { id: "voice", title: "Install offline voice (optional)", body: "Settings → Voice & You → Install offline voice sets up faster-whisper (CUDA on NVIDIA GPUs) and Kokoro." },
  { id: "phone", title: "Pair your phone (optional)", body: "PC: Settings → Phone App → Phone access on, then scan the QR code with the Android app." },
];

const CHECK_KEY = "sammi.install-checklist";
const CHECK_EVENT = "sammi:checklist";
const subscribeChecks = (cb: () => void) => {
  window.addEventListener(CHECK_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHECK_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const readChecks = () => window.localStorage.getItem(CHECK_KEY) ?? "";
const readChecksServer = () => "";

function Checklist() {
  const raw = useSyncExternalStore(subscribeChecks, readChecks, readChecksServer);
  const done = new Set(raw ? raw.split(",") : []);
  const toggle = (id: string) => {
    if (done.has(id)) done.delete(id);
    else done.add(id);
    window.localStorage.setItem(CHECK_KEY, [...done].join(","));
    window.dispatchEvent(new Event(CHECK_EVENT));
  };
  const count = CHECKLIST.filter((c) => done.has(c.id)).length;

  return (
    <section className="glass rounded-3xl p-6 sm:p-7" aria-labelledby="checklist-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="checklist-title" className="font-display text-xl font-bold text-white">
          After you download
        </h2>
        <span className="font-mono text-xs text-ink-mute">
          {count}/{CHECKLIST.length} done
        </span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/6">
        <div className="h-full rounded-full bg-gradient-to-r from-accent to-emerald transition-[width] duration-500" style={{ width: `${(count / CHECKLIST.length) * 100}%` }} />
      </div>
      <ol className="mt-5 space-y-2">
        {CHECKLIST.map((c) => {
          const checked = done.has(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(c.id)}
                className={`flex w-full gap-3 rounded-xl border p-3.5 text-left transition ${checked ? "border-emerald/30 bg-emerald/[0.05]" : "border-line bg-abyss/40 hover:border-line-strong"}`}
              >
                {checked ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-ink-mute" />}
                <span>
                  <span className={`block text-sm font-semibold ${checked ? "text-ink-soft line-through decoration-emerald/60" : "text-white"}`}>{c.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-mute">{c.body}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function WelcomeBar() {
  const { user, resendVerification, refreshUser } = useAuth();
  const [sending, setSending] = useState(false);
  if (!user) return null;
  const name = user.displayName || user.email?.split("@")[0] || "there";
  const providers = user.providers.map((p) => (p === "google.com" ? "Google" : p === "github.com" ? "GitHub" : p === "password" ? "Email" : p)).join(" · ");

  return (
    <div className="glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <p className="font-display text-lg font-bold text-white">Welcome, {name}</p>
        <p className="truncate text-sm text-ink-mute">
          {user.email} {providers && <span className="text-ink-mute/80">· via {providers}</span>}
        </p>
      </div>
      {user.preview ? (
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyan sm:self-auto">
          <FlaskConical className="h-3.5 w-3.5" /> Local preview session — connect Firebase to go live
        </span>
      ) : user.verified ? (
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1.5 text-xs font-semibold text-emerald sm:self-auto">
          <BadgeCheck className="h-4 w-4" /> Verified account
        </span>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber/30 bg-amber/10 px-3 py-1.5 text-xs font-semibold text-amber">
            <MailWarning className="h-4 w-4" /> Email not verified
          </span>
          <button
            type="button"
            disabled={sending}
            onClick={async () => {
              setSending(true);
              try {
                await resendVerification();
                toast.success("Verification email sent.");
              } catch (err) {
                toast.error(authErrorMessage(err));
              } finally {
                setSending(false);
              }
            }}
            className="btn btn-ghost px-3 py-1.5 text-xs"
          >
            Resend link
          </button>
          <button type="button" onClick={() => void refreshUser()} className="btn btn-ghost px-3 py-1.5 text-xs">
            I&apos;ve verified
          </button>
        </div>
      )}
    </div>
  );
}

export function DownloadCenter() {
  const params = useSearchParams();
  const { busy, run } = useDownloader();
  const installer = getRelease("windows-installer");
  const portable = getRelease("windows-portable");
  const apk = getRelease("android-apk");
  const bundle = getRelease("docs-bundle");
  const guides = (["guide-installation", "guide-manual", "guide-start-stop"] as const).map((id) => getRelease(id)).filter(Boolean) as ReleaseItem[];

  const error = params.get("error");
  useEffect(() => {
    if (error) toast.error(ROUTE_ERRORS[error] ?? "The download couldn't start.");
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header>
        <span className="eyebrow">
          <HardDrive className="h-3.5 w-3.5" /> Downlink
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Download Center</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Official builds of <strong className="font-semibold text-white">S.A.M.M.I. (Sophisticated Adaptive Multimodal Machine Intelligence)</strong>. Every file is listed with its exact size and SHA-256 so you can verify it before running it.
        </p>
      </header>

      <WelcomeBar />

      {/* Primary Windows card */}
      <article className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-surface-2 via-surface to-abyss p-6 shadow-[0_40px_120px_-50px_rgba(34,211,238,0.6)] sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" aria-hidden />
        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent-soft ring-1 ring-accent/30">
                <WindowsGlyph className="h-3.5 w-3.5" /> Windows 10 / 11 · x64
              </span>
              <span className="rounded-full bg-emerald/10 px-3 py-1 font-mono text-xs text-emerald ring-1 ring-emerald/25">v{installer?.version ?? VERSIONS.desktop} · latest</span>
              {releaseDate && <span className="font-mono text-xs text-ink-mute">released {releaseDate}</span>}
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">S.A.M.M.I. Setup</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
              Per-user installer with Electron and FFmpeg bundled. Creates Start Menu and Desktop shortcuts for <em>S.A.M.M.I.</em> and{" "}
              <em>Stop S.A.M.M.I.</em>, keeps your data in <code className="code-inline">%LOCALAPPDATA%\S.A.M.M.I</code> across upgrades, and opens the
              first-run wizard when it finishes.
            </p>
            <ul className="mt-5 grid grid-cols-1 gap-2 text-[13px] text-ink-soft sm:grid-cols-2">
              {["49 tools · Offline / Hybrid / Online", "Local Ollama & llama.cpp, or your own keys", "Optional local image engine (asks first)", "Upgrades in place — settings are kept"].map((t) => (
                <li key={t} className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-center">
            <button
              type="button"
              onClick={() => run(installer)}
              disabled={!installer?.available || busy === "windows-installer"}
              className="btn btn-primary w-full py-4 text-base"
            >
              {busy === "windows-installer" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
              Download {installer?.fileName ?? "installer"}
            </button>
            <p className="mt-2 text-center font-mono text-xs text-ink-mute">
              {installer?.available ? `${formatBytes(installer.size)} · NSIS installer` : "Installer not found on this machine"}
            </p>
            {installer && <Checksum item={installer} />}
            {portable?.available && (
              <button type="button" onClick={() => run(portable)} disabled={busy === "windows-portable"} className="btn btn-ghost mt-3 w-full py-2.5 text-[13px]">
                {busy === "windows-portable" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
                Portable .zip instead ({formatBytes(portable.size)}) — no install, no registry
              </button>
            )}
          </div>
        </div>
        <p className="relative mt-6 flex gap-2 rounded-xl border border-amber/25 bg-amber/[0.06] px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
          The installer isn&apos;t code-signed yet. If SmartScreen says <em>&quot;Windows protected your PC&quot;</em>, click <strong className="text-white">More info → Run anyway</strong>.
        </p>
      </article>

      {/* Secondary downlinks */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SecondaryCard
          icon={Smartphone}
          color="#2dd4bf"
          title="Android Companion App"
          meta={`v${apk?.version ?? VERSIONS.android} · Android 7.0+ · ai.sammi.mobile`}
          body="Chat with Sammy, approve actions and create images from your phone over an encrypted, certificate-pinned link to your PC — or use it standalone with your own Gemini/OpenAI key."
          item={apk}
          busy={busy === "android-apk"}
          onDownload={() => run(apk)}
        >
          <p className="mt-3 text-xs leading-relaxed text-ink-mute">
            Signed with S.A.M.M.I.&apos;s own key (not the Play Store), so allow <em>Install unknown apps</em> and, if Play Protect warns, tap More details → Install
            anyway.
          </p>
        </SecondaryCard>

        <SecondaryCard
          icon={BookOpen}
          color="#22d3ee"
          title="Offline Setup & User Manual bundle"
          meta={`v${bundle?.version ?? VERSIONS.desktop} · ZIP · ${guides.length} PDF guides + README`}
          body="Installation Guide, User Manual and Start & Stop System Guide as PDFs, for setting up machines without internet."
          item={bundle}
          busy={busy === "docs-bundle"}
          onDownload={() => run(bundle)}
        >
          <ul className="mt-3 space-y-1.5">
            {guides.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => run(g)}
                  disabled={!g.available}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-ink-soft transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  <FileText className="h-4 w-4 shrink-0 text-accent-soft" />
                  <span className="truncate">{g.fileName}</span>
                  <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{formatBytes(g.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        </SecondaryCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Checklist />
        <section className="glass rounded-3xl p-6 sm:p-7" aria-labelledby="ollama-title">
          <h2 id="ollama-title" className="font-display text-xl font-bold text-white">
            Local model setup (Ollama)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Install Ollama from{" "}
            <a href="https://ollama.com/download" target="_blank" rel="noreferrer" className="link">
              ollama.com/download
            </a>{" "}
            or with winget, then pull the defaults. They fit a 4 GB GPU.
          </p>
          <CodeBlock className="mt-4" code={["winget install Ollama.Ollama", ...OLLAMA_MODELS.map((m) => m.cmd)].join("\n")} />
          <ul className="mt-4 space-y-2">
            {OLLAMA_MODELS.map((m) => (
              <li key={m.cmd} className="flex flex-col gap-0.5 rounded-xl border border-line bg-abyss/50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <code className="font-mono text-xs text-cyan">{m.cmd.replace("ollama pull ", "")}</code>
                <span className="text-xs text-ink-mute">{m.note}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] leading-relaxed text-ink-mute">
            Bigger GPU? Use <code className="code-inline">qwen2.5:7b</code> (8 GB) or <code className="code-inline">qwen2.5:14b</code> (12 GB+) and pick it in
            Settings → AI &amp; Network. See the{" "}
            <Link href="/docs#installation" className="link">
              installation docs
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
