import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "brand";
}) {
  const tones = {
    neutral: "bg-muted text-foreground",
    ok: "bg-brand-muted text-brand",
    warn: "bg-surface-alt text-warm",
    brand: "bg-brand text-white",
  };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}
