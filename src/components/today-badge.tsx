export function TodayBadge({ label = "Today" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-4 w-4 text-slate-600"
        aria-hidden="true"
      >
        <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" />
        <path strokeLinecap="round" d="M8 2.5v4M16 2.5v4M3.5 9.5h17" />
      </svg>
      <span>{label}</span>
    </span>
  );
}
