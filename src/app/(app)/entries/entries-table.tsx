"use client";

import { useState } from "react";
import { DateTime } from "luxon";
import { useAuth } from "@/auth/auth-context";
import { useSite } from "@/components/site-provider";
import { TodayBadge } from "@/components/today-badge";
import { useEntries } from "@/hooks/use-entries";

const AVATAR_TONES = [
  "bg-teal-100 text-teal-800",
  "bg-slate-200 text-slate-700",
  "bg-cyan-100 text-cyan-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function formatEntryTime(
  utc: number | null,
  fallbackLocal: string | null,
  timezone: string,
) {
  if (typeof utc === "number" && Number.isFinite(utc) && utc > 0) {
    const dt = DateTime.fromMillis(utc, { zone: timezone });
    if (dt.isValid) {
      return dt.toFormat("hh:mm a");
    }
  }
  return fallbackLocal ?? "--";
}

function formatDwell(minutes: number | null) {
  if (minutes === null) return "--";

  const totalMinutes = Math.max(0, Math.round(minutes));
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`;
}

function EntriesLoading() {
  return (
    <div
      className="rounded-xl border border-slate-200/80 bg-white p-5"
      aria-busy="true"
    >
      <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
      <div className="mt-4 space-y-3">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="h-12 animate-pulse rounded-lg bg-slate-100/70"
          />
        ))}
      </div>
    </div>
  );
}

function EntriesError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-white p-6 text-center">
      <h2 className="text-lg font-semibold text-slate-900">
        Could not load entries
      </h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
      >
        Try again
      </button>
    </div>
  );
}

function EntriesEmpty() {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
      <h2 className="text-lg font-semibold text-slate-900">No entries today</h2>
      <p className="mt-2 text-sm text-slate-600">
        There are no visitor entries for today yet.
      </p>
    </div>
  );
}

function SiteError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Could not load entries
        </h2>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

function SiteEmpty({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          No sites available
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          There are no sites to show entries for yet.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

function getPageItems(currentPage: number, totalPages: number) {
  const safeTotal = Math.max(1, totalPages);
  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, "ellipsis-end", safeTotal] as const;
  }

  if (currentPage >= safeTotal - 2) {
    return [
      1,
      "ellipsis-start",
      safeTotal - 2,
      safeTotal - 1,
      safeTotal,
    ] as const;
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    safeTotal,
  ] as const;
}

export default function EntriesTable() {
  const { isReady, token } = useAuth();
  const {
    site,
    siteId,
    isLoading: sitesLoading,
    isEmpty: sitesEmpty,
    error: sitesError,
    retry: retrySites,
  } = useSite();
  const [pagination, setPagination] = useState({ siteId: "", pageNumber: 1 });
  const pageNumber =
    siteId && pagination.siteId === siteId ? pagination.pageNumber : 1;
  const entries = useEntries(siteId, site?.timezone ?? null, pageNumber);

  if (!isReady || !token || sitesLoading) {
    return (
      <main className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="h-7 w-44 animate-pulse rounded bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
        </div>
        <EntriesLoading />
      </main>
    );
  }

  if (sitesError) {
    return <SiteError message={sitesError} onRetry={retrySites} />;
  }

  if (!site || !siteId || sitesEmpty) {
    return <SiteEmpty onRetry={retrySites} />;
  }

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Crowd Entries
        </h1>
        <p className="text-xs text-slate-500">
          {site.name} · times in {site.timezone}
        </p>
      </div>
      <TodayBadge />
    </div>
  );

  if (entries.status === "idle" || entries.status === "loading") {
    return (
      <main className="space-y-5">
        {header}
        <EntriesLoading />
      </main>
    );
  }

  if (entries.status === "error") {
    return (
      <main className="space-y-5">
        {header}
        <EntriesError
          message={entries.error ?? "Unable to load entries."}
          onRetry={entries.retry}
        />
      </main>
    );
  }

  if (!entries.data || entries.data.records.length === 0) {
    return (
      <main className="space-y-5">
        {header}
        <EntriesEmpty />
      </main>
    );
  }

  const {
    records,
    pageNumber: currentPage,
    totalPages,
  } = entries.data;

  const pageItems = getPageItems(currentPage, totalPages);

  function goToPage(nextPage: number) {
    if (!siteId) return;
    setPagination({ siteId, pageNumber: nextPage });
  }

  return (
    <main className="space-y-5">
      {header}

      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <div
          tabIndex={0}
          role="region"
          aria-label="Crowd entries table"
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-[#ededef] text-xs font-semibold text-slate-700">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Name
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Sex
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Entry
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Exit
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold">
                  Dwell Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => {
                const entryTime = formatEntryTime(
                  record.entryUtc,
                  record.entryLocal,
                  site.timezone,
                );
                const exitTime =
                  record.exitUtc === null && record.exitLocal === null
                    ? "--"
                    : formatEntryTime(
                        record.exitUtc,
                        record.exitLocal,
                        site.timezone,
                      );

                return (
                  <tr
                    key={`${record.personId}-${record.entryUtc}`}
                    className="text-slate-600 transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${getAvatarTone(record.personName)}`}
                        >
                          {getInitials(record.personName)}
                        </span>
                        <span className="truncate font-normal text-slate-700">
                          {record.personName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">--</td>
                    <td className="px-5 py-3.5 text-slate-700">{entryTime}</td>
                    <td className="px-5 py-3.5 text-slate-700">{exitTime}</td>
                    <td className="px-5 py-3.5 tabular-nums text-slate-700">
                      {formatDwell(record.dwellMinutes)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <nav
        aria-label="Entries pagination"
        className="flex flex-col items-center gap-2 pt-1"
      >
        <div className="flex items-center gap-1.5 text-sm">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m15 18-6-6 6-6"
              />
            </svg>
          </button>

          {pageItems.map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                onClick={() => goToPage(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`flex h-8 min-w-7 items-center justify-center px-1.5 text-sm transition ${
                  item === currentPage
                    ? "border-b-2 border-teal-600 font-semibold text-teal-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item}
              </button>
            ) : (
              <span
                key={item}
                className="flex h-8 min-w-7 items-center justify-center rounded border border-slate-300 bg-white px-2 text-xs text-slate-500"
              >
                ...
              </span>
            ),
          )}

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={totalPages <= 0 || currentPage >= totalPages}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m9 6 6 6-6 6"
              />
            </svg>
          </button>
        </div>

        <p className="text-[11px] text-slate-400">
          Sex is not returned by the entry-exit API
        </p>
      </nav>
    </main>
  );
}
