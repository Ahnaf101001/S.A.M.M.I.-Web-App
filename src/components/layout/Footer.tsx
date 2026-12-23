import Link from "next/link";
import { Emblem, Wordmark } from "@/components/brand/Emblem";
import { BRAND, VERSIONS } from "@/data/site";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#overview", label: "Overview" },
      { href: "/#capabilities", label: "Capabilities" },
      { href: "/#architecture", label: "Architecture" },
      { href: "/#requirements", label: "System requirements" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/download", label: "Download Hub" },
      { href: "/docs#installation", label: "Installation guide" },
      { href: "/docs#voice-commands", label: "Voice commands" },
      { href: "/docs#troubleshooting", label: "Troubleshooting" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/signin", label: "Sign in" },
      { href: "/signup", label: "Create an account" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line">
      <div className="mx-auto grid grid-cols-1 max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Emblem size={30} animated={false} />
            <Wordmark className="text-sm text-white" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-ink-mute">
            <span className="text-ink-soft">{BRAND.full}</span> — a local-first voice &amp; desktop AI assistant for Windows, with an Android companion.
          </p>
          <p className="font-mono text-xs text-ink-mute">
            Desktop v{VERSIONS.desktop} · Android v{VERSIONS.android}
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">{col.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-ink-mute transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-ink-mute sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} S.A.M.M.I. Released under the MIT licence.</p>
          <p>Your data stays on your PC. Cloud providers are only used with your own keys.</p>
        </div>
      </div>
    </footer>
  );
}
