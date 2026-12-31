import Link from "next/link";

const links = [
  { href: "/plan", label: "Plan" },
  { href: "/meals", label: "Meals" },
  { href: "/pay", label: "Pay" },
  { href: "/admin", label: "Admin" },
];

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/plan" className="text-lg font-semibold text-brand">
            Healthy Foods
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full bg-brand-muted px-3 py-1 font-medium text-brand"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="mb-4 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </main>
    </div>
  );
}
