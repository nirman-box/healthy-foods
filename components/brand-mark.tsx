export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`grid h-9 w-9 place-items-center rounded-xl ${light ? "bg-white text-brand" : "bg-brand text-white"}`}
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 21c4-4 7-7.2 7-11a7 7 0 1 0-14 0c0 3.8 3 7 7 11Z" />
          <path d="M12 11.5c1.4-1.6 2.2-2.8 2.2-4.2a2.2 2.2 0 1 0-4.4 0c0 1.4.8 2.6 2.2 4.2Z" />
        </svg>
      </span>
      <span
        className={`text-lg font-extrabold tracking-tight md:text-xl ${light ? "text-white" : "text-brand"}`}
      >
        Healthy Foods
      </span>
    </span>
  );
}
