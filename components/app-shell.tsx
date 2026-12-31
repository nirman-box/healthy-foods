"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, Home, Shield, Soup, Truck, Wallet } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { trackLogout } from "@/lib/session-gate";
import { cn } from "@/lib/utils";

type Session = { email?: string; role?: string };

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let active = true;
    void fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (active) setSession(body);
      })
      .catch(() => {
        if (active) setSession(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const role = session?.role;
  const links = [
    { href: "/plan", label: "Home", icon: Home, show: role === "subscriber" || role === "admin" },
    { href: "/meals", label: "Menu", icon: Soup, show: role === "subscriber" },
    { href: "/kitchen", label: "Kitchen", icon: ClipboardList, show: role === "kitchen" },
    { href: "/delivery", label: "Drops", icon: Truck, show: role === "delivery" },
    { href: "/pay", label: "Pay", icon: Wallet, show: role === "subscriber" },
    { href: "/admin", label: "Admin", icon: Shield, show: role === "admin" },
  ].filter((link) => link.show);

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-4">
          <Link
            href={role === "kitchen" ? "/kitchen" : role === "delivery" ? "/delivery" : "/plan"}
          >
            <BrandMark />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold",
                    pathname === link.href
                      ? "bg-brand text-white"
                      : "text-foreground hover:bg-brand-muted",
                  )}
                >
                  <Icon size={16} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-40 truncate text-sm text-muted-foreground sm:inline">
              {session?.email ?? ""}
            </span>
            <button
              type="button"
              className="rounded-full border border-border px-3 py-2 text-sm font-semibold text-brand"
              onClick={() => {
                void trackLogout(fetch("/api/auth/logout", { method: "POST" })).then(() => {
                  window.location.href = "/login";
                });
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight md:mb-8 md:text-[2.75rem] md:leading-[1.1]">
          {title}
        </h1>
        {children}
      </main>
      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface md:hidden"
        aria-label="Mobile"
      >
        <div className="mx-auto flex max-w-6xl justify-around px-2 py-2">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex min-h-12 min-w-14 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-xs font-semibold",
                  pathname === link.href ? "bg-brand-muted text-brand" : "text-muted-foreground",
                )}
              >
                <Icon size={20} />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
