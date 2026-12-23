"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Download, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Emblem, Wordmark } from "@/components/brand/Emblem";
import { NAV_LINKS } from "@/data/site";
import { useAuth, type AppUser } from "@/lib/auth-context";

function initials(u: AppUser) {
  const source = u.displayName || u.email || "?";
  const parts = source.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function Avatar({ user }: { user: AppUser }) {
  return (
    <span className="relative inline-flex">
      {user.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element -- provider avatars come from many hosts
        <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full border border-line-strong object-cover" />
      ) : (
        <span className="grid h-9 w-9 place-items-center rounded-full border border-periwinkle/40 bg-gradient-to-br from-periwinkle/40 to-cyan/20 text-xs font-bold text-white">
          {initials(user)}
        </span>
      )}
      {user.verified && (
        <BadgeCheck className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-void text-emerald" aria-label="Verified account" />
      )}
    </span>
  );
}

export function Navbar() {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out.");
    router.push("/");
  };

  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background,border-color,box-shadow] duration-300 ${
        scrolled || open ? "glass-strong border-x-0 border-t-0 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)]" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="S.A.M.M.I. home">
          <Emblem size={34} />
          <Wordmark className="text-[15px] text-white transition group-hover:text-periwinkle-soft" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(l.href) ? "bg-white/6 text-white" : "text-ink-soft hover:bg-white/5 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {loading ? (
            <span className="h-9 w-44 animate-pulse rounded-xl bg-white/5" aria-hidden />
          ) : user ? (
            <>
              <Link href="/download" className="btn btn-ghost px-3 py-2">
                <Download className="h-4 w-4" /> Download Hub
              </Link>
              <div className="flex items-center gap-2.5 rounded-xl border border-line px-2.5 py-1.5">
                <Avatar user={user} />
                <div className="max-w-[10rem] leading-tight">
                  <p className="truncate text-sm font-semibold text-white">{user.displayName || user.email}</p>
                  <p className={`text-[11px] ${user.verified ? "text-emerald" : "text-amber"}`}>
                    {user.preview ? "Local preview" : user.verified ? "Verified" : "Email not verified"}
                  </p>
                </div>
              </div>
              <button type="button" onClick={handleSignOut} className="btn btn-ghost px-3 py-2" aria-label="Sign out">
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/signin" className="btn btn-ghost px-4 py-2">
                Sign In
              </Link>
              <Link href="/download" className="btn btn-primary px-4 py-2">
                Get S.A.M.M.I.
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-ghost p-2 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <div className="space-y-1 px-4 pb-5 pt-3">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink-soft hover:bg-white/5 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 border-t border-line pt-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 px-1">
                      <Avatar user={user} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{user.displayName || user.email}</p>
                        <p className={`text-xs ${user.verified ? "text-emerald" : "text-amber"}`}>
                          {user.preview ? "Local preview" : user.verified ? "Verified" : "Email not verified"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/download" className="btn btn-primary">
                        <Download className="h-4 w-4" /> Download Hub
                      </Link>
                      <button type="button" onClick={handleSignOut} className="btn btn-secondary">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/signin" className="btn btn-secondary">
                      Sign In
                    </Link>
                    <Link href="/download" className="btn btn-primary">
                      Get S.A.M.M.I.
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
