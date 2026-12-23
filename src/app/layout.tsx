import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BRAND } from "@/data/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${BRAND.short} — ${BRAND.long}`,
    template: `%s · ${BRAND.short}`,
  },
  description:
    "S.A.M.M.I. is a local-first multimodal voice & desktop AI assistant for Windows: Offline, Hybrid and Online LLM modes, English/বাংলা/Banglish voice, screen & camera vision, 48 PC automation tools and a human-in-the-loop safety gate.",
  applicationName: BRAND.short,
  keywords: ["S.A.M.M.I.", "Sammy", "AI assistant", "Windows", "Ollama", "local LLM", "voice assistant", "Bangla", "Banglish"],
  openGraph: {
    title: `${BRAND.short} — ${BRAND.long}`,
    description: BRAND.tagline,
    images: [{ url: "/screens/hud-overview.png", width: 1360, height: 840, alt: "The S.A.M.M.I. desktop HUD" }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070711",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body>
        <div className="site-backdrop" aria-hidden />
        <AuthProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-periwinkle focus:px-4 focus:py-2 focus:text-[#120f2b]"
          >
            Skip to content
          </a>
          <Navbar />
          <main id="main" className="relative">
            {children}
          </main>
          <Footer />
          <Toaster
            theme="dark"
            position="top-center"
            richColors
            closeButton
            toastOptions={{ style: { background: "#131226", border: "1px solid rgb(255 255 255 / 0.12)", color: "#ecebff" } }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
