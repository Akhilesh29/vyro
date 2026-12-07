"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { isLeaving } from "@/lib/browser-db";
import { useVyro } from "./providers";
import { Splash, Wordmark } from "./ui";

const links = [
  { href: "/today", label: "Today" },
  { href: "/progress", label: "Progress" },
  { href: "/library", label: "Library" },
  { href: "/profile", label: "Profile" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const { ready, user, profile } = useVyro();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || isLeaving()) return;
    if (!user) router.replace("/login");
    else if (!profile) router.replace("/onboarding");
  }, [ready, user, profile, router]);

  if (!ready || !user || !profile) return <Splash />;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[220px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line px-7 py-8 md:flex">
        <Link href="/today" aria-label="Vyro, today">
          <Wordmark />
        </Link>
        <nav className="mt-12 flex flex-col" aria-label="Primary">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center text-[15px] ${active ? "font-medium text-ink" : "text-muted"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div>
        <div className="px-5 pt-6 md:hidden">
          <Link href="/today" aria-label="Vyro, today">
            <Wordmark />
          </Link>
        </div>
        <main className="mx-auto w-full max-w-[520px] px-5 pb-28 pt-8 md:pb-16 md:pt-12">{children}</main>
      </div>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Primary"
      >
        <div className="grid h-16 grid-cols-4">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-center text-sm ${active ? "font-medium text-ink" : "text-muted"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
