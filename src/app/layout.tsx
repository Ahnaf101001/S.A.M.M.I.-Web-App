import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BRAND, SITE_URL } from "@/data/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });

const DESCRIPTION = `${BRAND.full} is a local-first multimodal voice & desktop AI assistant for Windows: Offline, Hybrid and Online LLM modes, English/বাংলা/Banglish voice, screen & camera vision, 49 PC automation tools and a human-in-the-loop safety gate.`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? SITE_URL : "http://localhost:3000")),
  title: {
    default: BRAND.full,
    template: `%s · ${BRAND.full}`,
  },
  description: DESCRIPTION,
  applicationName: BRAND.short,
  keywords: ["S.A.M.M.I.", "Sophisticated Adaptive Multimodal Machine Intelligence", "Sammy", "AI assistant", "Windows", "Ollama", "local LLM", "voice assistant", "Bangla", "Banglish"],
  openGraph: {
    title: BRAND.full,
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: BRAND.full,
    images: [{ url: "/screens/hud-overview.png", width: 1360, height: 840, alt: "The S.A.M.M.I. desktop HUD" }],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.full,
    description: DESCRIPTION,
    images: ["/screens/hud-overview.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#030812",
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
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-[#02121a]"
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
            toastOptions={{ style: { background: "#060d1a", border: "1px solid rgb(34 211 238 / 0.2)", color: "#e2e8f0" } }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
