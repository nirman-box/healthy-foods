import { BrandMark } from "@/components/brand-mark";

export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-background md:grid-cols-2">
      <section className="relative hidden overflow-hidden md:block">
        <img
          src="/food/millet-bowl.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand via-brand/40 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-10 text-white">
          <BrandMark light />
          <h2 className="mt-8 max-w-sm text-4xl font-extrabold leading-tight">
            Fresh bowls, booked for the week.
          </h2>
          <p className="mt-3 max-w-sm text-base font-semibold text-white">
            Pause, skip, or book the next slot from one plan.
          </p>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 md:hidden">
            <BrandMark />
          </div>
          <div className="rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </section>
    </main>
  );
}
