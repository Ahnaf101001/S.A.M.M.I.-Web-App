# S.A.M.M.I. Web

Product website, sign-in and download center for **S.A.M.M.I. — Sophisticated Adaptive Multimodal Machine Intelligence**.

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · Firebase Auth · Motion.

## Run locally

```powershell
cd "H:\S.A.M.M.I\S.A.M.M.I. Web App"
npm install
npm run dev          # http://localhost:3000
```

`predev` / `prebuild` run `scripts/sync-releases.mjs`. It reads the real builds from `SAMMI_ROOT` (default `..` = `H:\S.A.M.M.I`): `Installer\SAMMI-Setup-<ver>.exe`, the portable zip, `APK\S.A.M.M.I.apk` and the `Guide\*.pdf` files. It hashes them (SHA-256, cached), builds `.cache/downloads/SAMMI-Offline-Docs-<ver>.zip`, and writes `src/data/releases.generated.json`.

| Script | |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (flat config, `eslint-config-next`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run releases` | Re-scan artifacts after a new desktop build |

## Routes

| Route | |
|---|---|
| `/` | Landing page: hero with neural core, mode & safety preview, capabilities, architecture, requirements |
| `/signin`, `/signup` | Email/password (with verification and reset), Google and GitHub |
| `/download` | Protected Download Center |
| `/docs` | Searchable docs |
| `POST /api/download/:id` | Verifies the Firebase ID token, then streams the file (or redirects to `SAMMI_DOWNLOAD_BASE_URL`) |

## Firebase

Copy `.env.example` to `.env.local` and fill in the `NEXT_PUBLIC_FIREBASE_*` keys. In the Firebase console, enable Email/Password, Google and GitHub under Authentication → Sign-in method. GitHub also needs an OAuth app whose callback URL is the one Firebase shows. Add your production domain under Authentication → Settings → Authorized domains.

Without keys, the sign-in page shows a setup banner. In development it also offers a **local preview mode**, so you can inspect `/download`. Production refuses downloads until Firebase is configured.

## Deploying later

The binaries are not copied into `public/`: the download route streams them from `SAMMI_ROOT`. On a host without `H:\S.A.M.M.I`, upload the files to GitHub Releases, R2 or S3 and set `SAMMI_DOWNLOAD_BASE_URL`. The committed `releases.generated.json` keeps the sizes and hashes.
