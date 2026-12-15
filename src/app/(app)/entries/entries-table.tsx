"use client";

import { useState } from "react";
import { useAuth } from "@/auth/auth-context";
import { useSite } from "@/components/site-provider";
import { useEntries } from "@/hooks/use-entries";

function formatDwell(minutes: number | null) {
  if (minutes === null) return "—";

  const totalMinutes = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours === 0) return `${remainingMinutes}m`;
  if (remainingMinutes === 0) return `${hours}h`;

  return `${hours}h ${remainingMinutes}m`;
}

function StillInsideBadge() {
  return (
    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
      Still inside
    </span>
  );
}

function EntriesLoading() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-busy="true">
      <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 space-y-3">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="h-10 animate-pulse rounded-lg bg-slate-100" />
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
    <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        Could not load entries
      </h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
      >
        Try again
      </button>
    </div>
  );
}

function EntriesEmpty() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">No entries today</h2>
      <p className="mt-2 text-sm text-slate-600">
        There are no visitor entries for today yet.
      </p>
    </div>
  );
}

function SiteError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Could not load entries
        </h2>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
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
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">No sites available</h2>
        <p className="mt-2 text-sm text-slate-600">
          There are no sites to show entries for yet.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          Try again
        </button>
      </div>
    </main>
  );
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
  const [pageNumber, setPageNumber] = useState(1);
  const entries = useEntries(siteId, site?.timezone ?? null, pageNumber);

  if (!isReady || !token || sitesLoading) {
    return (
      <main className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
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

  if (entries.status === "idle" || entries.status === "loading") {
    return (
      <main className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Crowd Entries
          </h1>
          <p className="text-sm text-slate-500">
            {site.name} · times in {site.timezone}
          </p>
        </div>
        <EntriesLoading />
      </main>
    );
  }

  if (entries.status === "error") {
    return (
      <main className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Crowd Entries
          </h1>
          <p className="text-sm text-slate-500">
            {site.name} · times in {site.timezone}
          </p>
        </div>
        <EntriesError
          message={entries.error ?? "Unable to load entries."}
          onRetry={entries.retry}
        />
      </main>
    );
  }

  if (!entries.data || entries.data.records.length === 0) {
    return (
      <main className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Crowd Entries
          </h1>
          <p className="text-sm text-slate-500">
            {site.name} · times in {site.timezone}
          </p>
        </div>
        <EntriesEmpty />
      </main>
    );
  }

  const { records, pageNumber: currentPage, pageSize, totalPages } = entries.data;

  return (
    <main className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Crowd Entries
          </h1>
          <p className="text-sm text-slate-500">
            {site.name} · times in {site.timezone}
          </p>
        </div>
        <p className="text-xs text-slate-500">Today&apos;s visitor activity</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-slate-900">Visitors</h2>
          <p className="text-xs text-slate-500">
            Page {currentPage} of {totalPages} · {pageSize} per page
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Visitor name</th>
                <th className="px-4 py-3 font-semibold">Gender</th>
                <th className="px-4 py-3 font-semibold">Entry time</th>
                <th className="px-4 py-3 font-semibold">Exit time</th>
                <th className="px-4 py-3 font-semibold">Dwell time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => (
                <tr key={record.personId} className="text-slate-700">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {record.personName}
                  </td>
                  <td className="px-4 py-3 text-slate-400">—</td>
                  <td className="px-4 py-3">{record.entryLocal}</td>
                  <td className="px-4 py-3">
                    {record.exitLocal ? (
                      record.exitLocal
                    ) : (
                      <StillInsideBadge />
                    )}
                  </td>
                  <td className="px-4 py-3">{formatDwell(record.dwellMinutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Gender is not provided by the entry-exit endpoint.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPageNumber(currentPage - 1)}
              disabled={currentPage <= 1}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPageNumber(currentPage + 1)}
              disabled={totalPages <= 0 || currentPage >= totalPages}
              className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
