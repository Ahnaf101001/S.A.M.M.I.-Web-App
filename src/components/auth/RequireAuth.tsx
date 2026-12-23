"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

/** Client-side route guard: unauthenticated visitors go to /signin?redirect=<this page>. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="grid min-h-[60dvh] place-items-center" role="status" aria-live="polite">
        <p className="flex items-center gap-2 text-sm text-ink-mute">
          <Loader2 className="h-4 w-4 animate-spin" />
          {loading ? "Checking your session…" : "Redirecting to sign in…"}
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
