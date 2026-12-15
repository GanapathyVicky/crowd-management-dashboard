"use client";

import { useAuth } from "@/auth/auth-context";
import { useSite } from "@/components/site-provider";
import { useDashboardData } from "@/hooks/use-dashboard-data";

type ChangeDirection = "up" | "down" | "flat";

interface Change {
  direction: ChangeDirection;
  percentage: number;
}

function calculateChange(current: number, previous: number): Change {
  const difference = current - previous;

  if (difference === 0) {
    return { direction: "flat", percentage: 0 };
  }

  return {
    direction: difference > 0 ? "up" : "down",
    percentage: previous === 0 ? 100 : (Math.abs(difference) / previous) * 100,
  };
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

function ChangeIcon({ direction }: { direction: ChangeDirection }) {
  if (direction === "up") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0-6 6m6-6 6 6" />
      </svg>
    );
  }

  if (direction === "down") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0 6-6m-6 6-6-6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path strokeLinecap="round" d="M5 12h14" />
    </svg>
  );
}

function ChangeBadge({ change }: { change: Change }) {
  const styles = {
    up: "bg-emerald-50 text-emerald-700",
    down: "bg-rose-50 text-rose-700",
    flat: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[change.direction]}`}
      aria-label={`${change.direction} ${change.percentage.toFixed(1)} percent`}
    >
      <ChangeIcon direction={change.direction} />
      {change.percentage.toFixed(1)}%
    </span>
  );
}

function MetricCard({
  title,
  value,
  hint,
  change,
}: {
  title: string;
  value: string;
  hint: string;
  change?: Change;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {change ? <ChangeBadge change={change} /> : null}
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <main className="space-y-6" aria-busy="true">
      <div className="space-y-2">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-slate-200" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
            <div className="mt-5 h-9 w-24 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 h-5 w-40 animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </main>
  );
}

function DashboardError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          Could not load dashboard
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

function DashboardEmpty({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          No sites available
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          There are no sites to show dashboard data for yet.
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

export default function DashboardPage() {
  const { isReady, token } = useAuth();
  const {
    site,
    isLoading: sitesLoading,
    isEmpty: sitesEmpty,
    error: sitesError,
    retry: retrySites,
  } = useSite();
  const { data, status, error, retry } = useDashboardData(site);

  if (!isReady || !token) {
    return <DashboardSkeleton />;
  }

  if (sitesLoading) {
    return <DashboardSkeleton />;
  }

  if (sitesError) {
    return <DashboardError message={sitesError} onRetry={retrySites} />;
  }

  if (!site || sitesEmpty) {
    return <DashboardEmpty onRetry={retrySites} />;
  }

  if (status === "idle" || status === "loading") {
    return <DashboardSkeleton />;
  }

  if (status === "error" || !data) {
    return (
      <DashboardError
        message={error ?? "Unable to load dashboard data."}
        onRetry={retry}
      />
    );
  }

  const footfallChange = calculateChange(
    data.footfallToday,
    data.footfallYesterday,
  );
  const dwellChange = calculateChange(data.dwellToday, data.dwellYesterday);

  return (
    <main className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Overview
          </h2>
          <p className="text-sm text-slate-500">
            {site.name} · {site.city}, {site.country}
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Compared up to the same local time in {site.timezone}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title="Live Occupancy"
          value={
            data.liveOccupancy === null ? "No data" : formatNumber(data.liveOccupancy)
          }
          hint={
            data.liveOccupancy === null
              ? "No hourly occupancy data yet"
              : "Latest hourly average"
          }
        />
        <MetricCard
          title="Today's Footfall"
          value={formatNumber(data.footfallToday)}
          hint="vs same time yesterday"
          change={footfallChange}
        />
        <MetricCard
          title="Average Dwell Time"
          value={`${formatNumber(data.dwellToday)} min`}
          hint="vs same time yesterday"
          change={dwellChange}
        />
      </div>
    </main>
  );
}
