#!/usr/bin/env node
/**
 * sync-releases.mjs
 *
 * Reads the real S.A.M.M.I. build artifacts from SAMMI_ROOT (default: the
 * parent folder of this project, i.e. H:\S.A.M.M.I) and writes
 * src/data/releases.generated.json with file name, size and SHA-256 for each.
 *
 * - Installer:  Installer/SAMMI-Setup-<version>.exe  (version from Installer/latest.yml)
 * - Portable:   Installer/SAMMI-Portable-<version>-win-x64.zip
 * - Android:    APK/S.A.M.M.I.apk
 * - Guides:     Guide/*.pdf, plus a generated offline docs bundle (.cache/downloads/*.zip)
 *
 * Binaries are NOT copied into the project: /api/download streams them from
 * SAMMI_ROOT after checking the user's Firebase ID token. Hashes are cached by
 * size + mtime in .cache/release-hashes.json so `npm run dev` stays fast.
 *
 * If SAMMI_ROOT does not exist (e.g. on a CI/deploy machine) and a manifest is
 * already committed, the manifest is left untouched.
 */
import { createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
loadEnvFile(path.join(projectDir, ".env.local"));
const root = path.resolve(projectDir, process.env.SAMMI_ROOT?.trim() || "..");
const cacheDir = path.join(projectDir, ".cache");
const bundleDir = path.join(cacheDir, "downloads");
const hashCachePath = path.join(cacheDir, "release-hashes.json");
const outPath = path.join(projectDir, "src", "data", "releases.generated.json");

const ANDROID_VERSION = "1.4.1"; // S.A.M.M.I/mobile/build-apk.ps1 VersionName (Reports/CHANGELOG.md)

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

function readLatestYml() {
  const p = path.join(root, "Installer", "latest.yml");
  if (!existsSync(p)) return {};
  const text = readFileSync(p, "utf8");
  return {
    version: text.match(/^version:\s*(.+)$/m)?.[1]?.trim(),
    releaseDate: text.match(/^releaseDate:\s*'?([^'\n]+)'?$/m)?.[1]?.trim(),
  };
}

function sha256(file) {
  return new Promise((resolve, reject) => {
    const h = createHash("sha256");
    createReadStream(file)
      .on("data", (d) => h.update(d))
      .on("end", () => resolve(h.digest("hex")))
      .on("error", reject);
  });
}

const hashCache = existsSync(hashCachePath) ? JSON.parse(readFileSync(hashCachePath, "utf8")) : {};

async function describe(abs) {
  if (!existsSync(abs)) return { available: false, size: 0, sha256: null, modified: null };
  const st = statSync(abs);
  const key = abs.toLowerCase();
  const cached = hashCache[key];
  let digest = cached && cached.size === st.size && cached.mtimeMs === st.mtimeMs ? cached.sha256 : null;
  if (!digest) {
    process.stdout.write(`  hashing ${path.basename(abs)} (${(st.size / 1048576).toFixed(1)} MB)… `);
    digest = await sha256(abs);
    hashCache[key] = { size: st.size, mtimeMs: st.mtimeMs, sha256: digest };
    process.stdout.write("done\n");
  }
  return { available: true, size: st.size, sha256: digest, modified: st.mtime.toISOString() };
}

function buildDocsBundle(version, guides) {
  const present = guides.filter((g) => existsSync(path.join(root, g.rel)));
  if (present.length === 0) return null;
  const name = `SAMMI-Offline-Docs-${version}.zip`;
  const out = path.join(bundleDir, name);
  const stamp = present.map((g) => statSync(path.join(root, g.rel)).mtimeMs).join("|");
  const stampFile = `${out}.stamp`;
  if (existsSync(out) && existsSync(stampFile) && readFileSync(stampFile, "utf8") === stamp) return name;

  mkdirSync(bundleDir, { recursive: true });
  const files = {};
  for (const g of present) {
    const abs = path.join(root, g.rel);
    files[path.basename(abs)] = [readFileSync(abs), { mtime: statSync(abs).mtime, level: 6 }];
  }
  const readme = [
    `S.A.M.M.I. ${version} — Offline Setup & User Manual bundle`,
    "Sophisticated Adaptive Multimodal Machine Intelligence",
    "",
    "Contents:",
    ...present.map((g) => `  - ${path.basename(g.rel)}  (${g.label})`),
    "",
    "Start with SAMMI_Installation_Guide.pdf.",
    "Local AI models (run in PowerShell after installing Ollama from https://ollama.com/download):",
    "  ollama pull qwen2.5:3b",
    "  ollama pull nomic-embed-text",
    "  ollama pull qwen2.5vl:3b",
    "",
  ].join("\r\n");
  files["README.txt"] = [new TextEncoder().encode(readme), { mtime: new Date(Math.max(...present.map((g) => statSync(path.join(root, g.rel)).mtimeMs))) }];
  writeFileSync(out, zipSync(files));
  writeFileSync(stampFile, stamp);
  console.log(`  built ${name}`);
  return name;
}

async function main() {
  if (!existsSync(root) || !existsSync(path.join(root, "Installer"))) {
    if (existsSync(outPath)) {
      console.log(`[releases] SAMMI_ROOT (${root}) has no Installer folder; keeping committed manifest.`);
      return;
    }
    console.warn(`[releases] SAMMI_ROOT (${root}) not found; writing an empty manifest.`);
  }

  const latest = readLatestYml();
  const version = latest.version || "4.7.0";
  const guides = [
    { id: "guide-installation", rel: "Guide/SAMMI_Installation_Guide.pdf", label: "Installation Guide" },
    { id: "guide-manual", rel: "Guide/SAMMI_User_Manual.pdf", label: "User Manual" },
    { id: "guide-start-stop", rel: "Guide/SAMMI_Start_and_Stop_System_Guide.pdf", label: "Start & Stop System Guide" },
  ];

  console.log(`[releases] scanning ${root} (desktop v${version})`);
  const bundleName = buildDocsBundle(version, guides);

  const defs = [
    { id: "windows-installer", base: "root", rel: `Installer/SAMMI-Setup-${version}.exe`, version },
    { id: "windows-portable", base: "root", rel: `Installer/SAMMI-Portable-${version}-win-x64.zip`, version },
    { id: "android-apk", base: "root", rel: "APK/S.A.M.M.I.apk", version: ANDROID_VERSION, downloadName: `SAMMI-Companion-${ANDROID_VERSION}.apk` },
    ...(bundleName ? [{ id: "docs-bundle", base: "cache", rel: `downloads/${bundleName}`, version }] : []),
    ...guides.map((g) => ({ id: g.id, base: "root", rel: g.rel, version })),
  ];

  const items = [];
  for (const d of defs) {
    const abs = path.join(d.base === "cache" ? cacheDir : root, d.rel);
    const info = await describe(abs);
    items.push({
      id: d.id,
      base: d.base,
      rel: d.rel,
      fileName: d.downloadName || path.basename(d.rel),
      version: d.version,
      ...info,
    });
  }

  mkdirSync(path.dirname(outPath), { recursive: true });
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(hashCachePath, JSON.stringify(hashCache, null, 2));

  const manifest = { desktopVersion: version, androidVersion: ANDROID_VERSION, releaseDate: latest.releaseDate || null, items };
  const next = JSON.stringify(manifest, null, 2) + "\n";
  if (!existsSync(outPath) || readFileSync(outPath, "utf8") !== next) writeFileSync(outPath, next);
  for (const i of items) console.log(`  ${i.available ? "✓" : "✗"} ${i.fileName.padEnd(42)} ${i.available ? (i.size / 1048576).toFixed(1) + " MB" : "missing"}`);
}

main().catch((err) => {
  console.error("[releases] failed:", err);
  process.exit(1);
});
