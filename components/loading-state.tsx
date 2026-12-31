export function LoadingState({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-[var(--shadow-card)]"
      role="status"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent"
        aria-hidden
      />
      <p className="text-sm font-semibold text-foreground">{label}</p>
    </div>
  );
}

export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} aria-hidden />;
}
