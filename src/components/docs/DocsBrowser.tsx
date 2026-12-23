"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Info, Search, TriangleAlert, X } from "lucide-react";
import { DOCS, sectionText, type DocBlock, type DocSection } from "@/data/docs";
import { TOOL_CATEGORIES, type ToolInfo } from "@/data/tools";
import { CodeBlock } from "@/components/ui/CopyButton";

const GROUPS = ["Get started", "Using S.A.M.M.I.", "Reference", "Help"] as const;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-periwinkle/30 px-0.5 text-white">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

const toolText = (t: ToolInfo) => `${t.name} ${t.desc} ${t.examples.join(" ")}`.toLowerCase();

function TierBadge({ tier }: { tier: ToolInfo["tier"] }) {
  const map = {
    1: { label: "Tier 1", cls: "text-emerald bg-emerald/10 ring-emerald/25" },
    2: { label: "Tier 2", cls: "text-orange bg-orange/10 ring-orange/25" },
    dynamic: { label: "Tier 1 / 2", cls: "text-amber bg-amber/10 ring-amber/25" },
  } as const;
  const m = map[tier];
  return <span className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] ring-1 ${m.cls}`}>{m.label}</span>;
}

function ToolsReference({ terms }: { terms: string[] }) {
  const cats = TOOL_CATEGORIES.map((c) => ({
    ...c,
    tools: terms.length ? c.tools.filter((t) => terms.every((q) => toolText(t).includes(q) || c.title.toLowerCase().includes(q))) : c.tools,
  })).filter((c) => c.tools.length);

  if (!cats.length) return <p className="text-sm text-ink-mute">No tools match this search.</p>;
  return (
    <div className="space-y-6">
      {cats.map((c) => (
        <div key={c.id}>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-mute">
            {c.title} <span className="text-ink-mute/70">({c.tools.length})</span>
          </h4>
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {c.tools.map((t) => (
              <li key={t.name} className="rounded-xl border border-line bg-abyss/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-[13px] text-cyan">
                    <Highlight text={t.name} terms={terms} />
                  </code>
                  <TierBadge tier={t.tier} />
                </div>
                <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">
                  <Highlight text={t.desc} terms={terms} />
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {t.examples.map((e) => (
                    <li key={e} className="rounded-md bg-white/[0.04] px-2 py-1 text-[12px] text-ink-soft">
                      “<Highlight text={e} terms={terms} />”
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Block({ block, terms }: { block: DocBlock; terms: string[] }): ReactNode {
  switch (block.type) {
    case "p":
      return (
        <p className="text-[15px] leading-relaxed text-ink-soft">
          <Highlight text={block.text} terms={terms} />
        </p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`space-y-2 pl-5 text-[15px] leading-relaxed text-ink-soft ${block.ordered ? "list-decimal marker:text-periwinkle-soft" : "list-disc marker:text-periwinkle/70"}`}>
          {block.items.map((it) => (
            <li key={it} className="pl-1">
              <Highlight text={it} terms={terms} />
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <div className="scrollbar-thin overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[36rem] text-left text-[13.5px]">
            <thead className="bg-white/[0.03]">
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri} className="border-t border-line/70 align-top">
                  {row.map((cell, ci) => (
                    <td key={ci} className={`px-4 py-3 leading-snug ${ci === 0 ? "font-semibold text-white" : "text-ink-soft"}`}>
                      <Highlight text={cell} terms={terms} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "code":
      return <CodeBlock code={block.code} />;
    case "note": {
      const warn = block.tone === "warn";
      const Icon = warn ? TriangleAlert : Info;
      return (
        <p className={`flex gap-3 rounded-xl border p-4 text-sm leading-relaxed text-ink-soft ${warn ? "border-orange/30 bg-orange/[0.06]" : "border-cyan/25 bg-cyan/[0.05]"}`}>
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${warn ? "text-orange" : "text-cyan"}`} />
          <span>
            <Highlight text={block.text} terms={terms} />
          </span>
        </p>
      );
    }
    case "tools":
      return <ToolsReference terms={terms} />;
  }
}

function matches(section: DocSection, terms: string[]) {
  if (!terms.length) return true;
  const text = sectionText(section);
  if (terms.every((t) => text.includes(t))) return true;
  if (section.blocks.some((b) => b.type === "tools")) {
    return TOOL_CATEGORIES.some((c) => c.tools.some((tool) => terms.every((q) => toolText(tool).includes(q) || c.title.toLowerCase().includes(q))));
  }
  return false;
}

export function DocsBrowser() {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const terms = useMemo(
    () =>
      deferred
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 1),
    [deferred],
  );
  const visible = useMemo(() => DOCS.filter((s) => matches(s, terms)), [terms]);

  // "/" or Ctrl+K focuses search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="max-w-3xl">
        <span className="eyebrow">Documentation</span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">S.A.M.M.I. Docs</h1>
        <p className="mt-2 text-ink-soft">Installation, voice commands, every tool, safety and troubleshooting — from the official v4.7 guides.</p>
      </header>

      <div className="sticky top-16 z-30 -mx-4 mt-8 bg-void/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <label htmlFor="docs-search" className="sr-only">
          Search the docs
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
          <input
            ref={inputRef}
            id="docs-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search — try “bangla”, “ollama”, “approval”, “volume”, “phone”…"
            className="field h-12 pl-11 pr-24"
            autoComplete="off"
          />
          <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
            {query ? (
              <button type="button" onClick={() => setQuery("")} className="grid h-7 w-7 place-items-center rounded-md text-ink-mute hover:bg-white/5 hover:text-white" aria-label="Clear search">
                <X className="h-4 w-4" />
              </button>
            ) : (
              <span className="kbd hidden sm:inline-flex">/</span>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-mute" aria-live="polite">
          {terms.length ? `${visible.length} of ${DOCS.length} sections match` : `${DOCS.length} sections`}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Docs sections" className="min-w-0 lg:sticky lg:top-44 lg:max-h-[calc(100dvh-12rem)] lg:self-start lg:overflow-y-auto scrollbar-thin">
          <div className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-6 lg:overflow-visible lg:pb-0">
            {GROUPS.map((g) => {
              const items = visible.filter((s) => s.group === g);
              if (!items.length) return null;
              return (
                <div key={g} className="contents lg:block">
                  <p className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute lg:block">{g}</p>
                  <ul className="contents lg:mt-2 lg:block lg:space-y-0.5">
                    {items.map((s) => (
                      <li key={s.id} className="shrink-0">
                        <a
                          href={`#${s.id}`}
                          className="block whitespace-nowrap rounded-lg border border-line px-3 py-1.5 text-sm text-ink-soft transition hover:bg-white/5 hover:text-white lg:border-0 lg:whitespace-normal"
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        <div className="min-w-0 space-y-6">
          {visible.length === 0 && (
            <div className="glass rounded-3xl p-10 text-center">
              <p className="font-display text-lg font-bold text-white">No results for “{query}”</p>
              <p className="mt-1 text-sm text-ink-mute">Try a shorter word, a tool name like “open_app”, or a Banglish phrase like “kholo”.</p>
            </div>
          )}
          {visible.map((s) => (
            <section key={s.id} id={s.id} className="glass scroll-mt-44 rounded-3xl p-6 sm:p-8" aria-labelledby={`${s.id}-title`}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-periwinkle-soft">{s.group}</p>
              <h2 id={`${s.id}-title`} className="mt-2 font-display text-2xl font-bold text-white">
                <Highlight text={s.title} terms={terms} />
              </h2>
              <p className="mt-1 text-sm text-ink-mute">{s.summary}</p>
              <div className="mt-6 space-y-5">
                {s.blocks.map((b, i) => (
                  <Block key={i} block={b} terms={terms} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
