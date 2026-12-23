import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to download S.A.M.M.I. for Windows and the Android companion app.",
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-4rem)]" />}>
      <SignInForm />
    </Suspense>
  );
}
