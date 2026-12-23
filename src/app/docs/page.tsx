import type { Metadata } from "next";
import { DocsBrowser } from "@/components/docs/DocsBrowser";

export const metadata: Metadata = {
  title: "Docs",
  description: "Install S.A.M.M.I., learn the voice commands and all 48 tools, and fix common problems.",
};

export default function DocsPage() {
  return <DocsBrowser />;
}
