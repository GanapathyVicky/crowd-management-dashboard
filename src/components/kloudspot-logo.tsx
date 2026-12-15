export function KloudspotLogo({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-8 w-8 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M18 3C9.716 3 3 9.716 3 18c0 3.74 1.367 7.16 3.63 9.79L5.2 32.8l5.16-1.36A14.93 14.93 0 0 0 18 33c8.284 0 15-6.716 15-15S26.284 3 18 3Z"
          fill="#ffffff"
        />
        <circle cx="15" cy="21" r="2.2" fill="#133336" />
        <path
          d="M15 15.2a5.8 5.8 0 0 1 5.8 5.8"
          stroke="#133336"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M15 10.6c5.744 0 10.4 4.656 10.4 10.4"
          stroke="#133336"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      {!compact ? (
        <span className="text-[19px] font-semibold tracking-tight text-white lowercase">
          kloudspot
        </span>
      ) : null}
    </span>
  );
}

export function SidebarMeshBackground() {
  return (
    <svg
      viewBox="0 0 240 520"
      fill="none"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-25 select-none"
      aria-hidden="true"
    >
      <g stroke="#5eead4" strokeOpacity="0.35" strokeWidth="1">
        <path d="M-20 310 75 260 145 340 40 390 Z" />
        <path d="M75 260 190 220 260 310 145 340 Z" />
        <path d="M145 340 260 310 220 430 95 455 Z" />
        <path d="M40 390 145 340 95 455 -15 470 Z" />
        <path d="M95 455 220 430 270 530 140 540 Z" />
        <path d="M-15 470 95 455 140 540 -20 540 Z" />
        <path d="M190 220 270 175 260 310" />
        <path d="M-20 230 75 260" />
      </g>
    </svg>
  );
}
