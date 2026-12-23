import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DownloadCenter } from "@/components/download/DownloadCenter";

export const metadata: Metadata = {
  title: "Download Center",
  description: "Download S.A.M.M.I. for Windows, the Android companion app and the offline user manual bundle.",
  robots: { index: false },
};

export default function DownloadPage() {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" />}>
      <RequireAuth>
        <DownloadCenter />
      </RequireAuth>
    </Suspense>
  );
}
