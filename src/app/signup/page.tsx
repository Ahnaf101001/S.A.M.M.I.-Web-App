import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a S.A.M.M.I. account with email, Google or GitHub to access the Windows and Android downloads.",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100dvh-4rem)]" />}>
      <SignUpForm />
    </Suspense>
  );
}
