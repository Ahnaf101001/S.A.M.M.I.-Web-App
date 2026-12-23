import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getRelease } from "@/data/releases";
import { RELEASE_BASE_URL } from "@/data/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/download/:id   (form field: token = Firebase ID token)
 *
 * Verifies the Firebase ID token against Google's public keys (no service
 * account needed), then delivers the artifact:
 *   1. SAMMI_DOWNLOAD_BASE_URL set  -> redirect there (self-hosted mirror);
 *   2. file present under SAMMI_ROOT -> stream it (local development);
 *   3. otherwise                     -> redirect to the public GitHub Release
 *      (the deployed site, where the 150–190 MB binaries are not on disk).
 * A form POST is used so the token never lands in a URL, history or log.
 */

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "";
const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

const CONTENT_TYPES: Record<string, string> = {
  ".exe": "application/vnd.microsoft.portable-executable",
  ".zip": "application/zip",
  ".apk": "application/vnd.android.package-archive",
  ".pdf": "application/pdf",
};

function back(req: Request, error: string) {
  return Response.redirect(new URL(`/download?error=${encodeURIComponent(error)}`, req.url), 303);
}

async function authorize(token: string | null): Promise<"ok" | "unauthenticated" | "unverified" | "misconfigured"> {
  if (!projectId) {
    // No Firebase project: only the local development preview may download.
    return process.env.NODE_ENV === "production" ? "misconfigured" : "ok";
  }
  if (!token) return "unauthenticated";
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
    });
    if (!payload.sub) return "unauthenticated";
    if (process.env.REQUIRE_VERIFIED_EMAIL === "true") {
      const provider = (payload.firebase as { sign_in_provider?: string } | undefined)?.sign_in_provider;
      const viaOAuth = provider === "google.com" || provider === "github.com";
      if (!payload.email_verified && !viaOAuth) return "unverified";
    }
    return "ok";
  } catch {
    return "unauthenticated";
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const release = getRelease(id);
  if (!release) return back(req, "not-found");

  const form = await req.formData().catch(() => null);
  const token = (form?.get("token") as string | null) || null;
  const verdict = await authorize(token);
  if (verdict !== "ok") return back(req, verdict);

  const hostedBase = process.env.SAMMI_DOWNLOAD_BASE_URL?.trim();
  const redirectTo = (base: string) =>
    Response.redirect(`${base.replace(/\/+$/, "")}/${encodeURIComponent(release.fileName)}`, 303);
  if (hostedBase) return redirectTo(hostedBase);

  // Artifacts live outside the project at runtime (SAMMI_ROOT); tell the bundler
  // not to trace them into the server output.
  const projectDir = process.cwd();
  const root = path.resolve(/*turbopackIgnore: true*/ projectDir, process.env.SAMMI_ROOT?.trim() || "..");
  const baseDir = release.base === "cache" ? path.join(/*turbopackIgnore: true*/ projectDir, ".cache") : root;
  const abs = path.resolve(/*turbopackIgnore: true*/ baseDir, release.rel);
  // The manifest is the only source of paths; still refuse anything outside its base.
  const insideBase = abs.startsWith(path.resolve(/*turbopackIgnore: true*/ baseDir) + path.sep);
  if (!insideBase || !existsSync(/*turbopackIgnore: true*/ abs)) {
    return release.available ? redirectTo(RELEASE_BASE_URL) : back(req, "missing-file");
  }

  const { size } = statSync(/*turbopackIgnore: true*/ abs);
  const stream = Readable.toWeb(createReadStream(/*turbopackIgnore: true*/ abs)) as ReadableStream<Uint8Array>;
  const ext = path.extname(abs).toLowerCase();

  return new Response(stream, {
    headers: {
      "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${release.fileName}"`,
      "Cache-Control": "private, no-store",
      ...(release.sha256 ? { "X-Checksum-SHA256": release.sha256 } : {}),
    },
  });
}

export function GET(req: Request) {
  return back(req, "use-download-page");
}
