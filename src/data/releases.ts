import manifest from "./releases.generated.json";

export type ReleaseId =
  | "windows-installer"
  | "windows-portable"
  | "android-apk"
  | "docs-bundle"
  | "guide-installation"
  | "guide-manual"
  | "guide-start-stop";

export interface ReleaseItem {
  id: ReleaseId;
  base: "root" | "cache";
  rel: string;
  fileName: string;
  version: string;
  available: boolean;
  size: number;
  sha256: string | null;
  modified: string | null;
}

export const RELEASES = manifest.items as ReleaseItem[];

export function getRelease(id: string): ReleaseItem | undefined {
  return RELEASES.find((r) => r.id === id);
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}
