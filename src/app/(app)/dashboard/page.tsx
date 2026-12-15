"use client";

import { useMemo } from "react";
import { useAuth } from "@/auth/auth-context";
import AlertsPanel from "@/components/alerts-panel";
import DemographicsCharts from "@/components/demographics-charts";
import OccupancyChart from "@/components/occupancy-chart";
import { useSite } from "@/components/site-provider";
import { TodayBadge } from "@/components/today-badge";
import {
  useComparisonData,
  useDemographicsData,
  useOccupancyData,
} from "@/hooks/use-dashboard-data";
import { useLiveOccupancy } from "@/hooks/use-live-occupancy";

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

function formatDwellDuration(minutes: number) {
  const totalSeconds = Math.max(0, Math.round(minutes * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return `${String(mins).padStart(2, "0")}min ${String(secs).padStart(2, "0")}sec`;
}

function formatPercentage(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1);
}

function TrendZigzagIcon({ direction }: { direction: ChangeDirection }) {
  if (direction === "up") {
    return (
      <svg
        viewBox="0 0 20 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-3.5 w-5 text-teal-600"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2 11 7 6l3.5 3.5L17.5 2.5M13.5 2.5h4v4"
        />
      </svg>
    );
  }

  if (direction === "down") {
    return (
      <svg
        viewBox="0 0 20 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-3.5 w-5 text-rose-600"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2 3 7 8l3.5-3.5 7 7M13.5 11.5h4v-4"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 20 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-3.5 w-5 text-slate-400"
      aria-hidden="true"
    >
      <path strokeLinecap="round" d="M2 7h15" />
    </svg>
  );
}

function ComparisonTrend({
  change,
  fallbackText,
}: {
  change?: Change;
  fallbackText: string;
}) {
  if (!change) {
    return (
      <div className="mt-4 space-y-1">
        <TrendZigzagIcon direction="flat" />
        <p className="text-xs text-slate-500">{fallbackText}</p>
      </div>
    );
  }

  const pct = formatPercentage(change.percentage);
  const label =
    change.direction === "up"
      ? `${pct}% More than yesterday`
      : change.direction === "down"
        ? `${pct}% Less than yesterday`
        : "Same as yesterday";

  return (
    <div className="mt-4 space-y-1">
      <TrendZigzagIcon direction={change.direction} />
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <main className="space-y-5" aria-busy="true">
      <div className="flex items-center justify-between">
        <div className="h-7 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
      </div>
      <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-36 animate-pulse rounded-xl border border-slate-200/80 bg-white lg:col-span-2" />
        <div className="h-36 animate-pulse rounded-xl border border-slate-200/80 bg-white" />
      </div>
      <div className="h-[360px] animate-pulse rounded-xl border border-slate-200/80 bg-white" />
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
      <div className="w-full max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          Could not load dashboard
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

function DashboardEmpty({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          No sites available
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          There are no sites to show dashboard data for yet.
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

function ComparisonError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-rose-800">
        Unable to load footfall and dwell data.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
      >
        Try again
      </button>
    </div>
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
  const occupancy = useOccupancyData(site);
  const comparison = useComparisonData(site);
  const demographics = useDemographicsData(site);
  const liveBuckets = useLiveOccupancy(site);
  const mergedBuckets = useMemo(
    () =>
      [...occupancy.buckets, ...liveBuckets].sort(
        (a, b) => a.utc - b.utc,
      ),
    [occupancy.buckets, liveBuckets],
  );
  const liveOccupancy = liveBuckets[liveBuckets.length - 1]?.avg ?? null;

  if (!isReady || !token || sitesLoading) {
    return <DashboardSkeleton />;
  }

  if (sitesError) {
    return <DashboardError message={sitesError} onRetry={retrySites} />;
  }

  if (!site || sitesEmpty) {
    return <DashboardEmpty onRetry={retrySites} />;
  }

  const latestOccupancyBucket = mergedBuckets[mergedBuckets.length - 1];
  const cardOccupancy = liveOccupancy ?? latestOccupancyBucket?.avg ?? null;
  const comparisonLoading =
    comparison.status === "idle" || comparison.status === "loading";

  const footfallChange = comparison.data
    ? calculateChange(
        comparison.data.footfallToday,
        comparison.data.footfallYesterday,
      )
    : undefined;
  const dwellChange = comparison.data
    ? calculateChange(
        comparison.data.dwellToday,
        comparison.data.dwellYesterday,
      )
    : undefined;

  const occupancyLoading =
    occupancy.status === "idle" || occupancy.status === "loading";
  const occupancyHint = occupancyLoading
    ? "Loading occupancy..."
    : occupancy.status === "error" && liveOccupancy === null
      ? "Data unavailable"
      : liveOccupancy !== null
        ? "Live update"
        : cardOccupancy === null
          ? "No hourly occupancy data yet"
          : "Latest hourly average";

  return (
    <main className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Overview
          </h1>
          <p className="text-xs text-slate-500">
            {site.name} · {site.city}, {site.country} ({site.timezone})
          </p>
        </div>
        <TodayBadge />
      </div>

      {comparison.status === "error" ? (
        <ComparisonError onRetry={comparison.retry} />
      ) : null}

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold text-slate-800">Occupancy</h2>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="grid divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-2">
            <div className="p-5">
              <p className="text-sm font-medium text-slate-700">
                Live Occupancy
              </p>
              <p className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                {occupancyLoading
                  ? "..."
                  : cardOccupancy === null
                    ? "No data"
                    : formatNumber(cardOccupancy)}
              </p>
              <div className="mt-4 space-y-1">
                <TrendZigzagIcon
                  direction={cardOccupancy !== null ? "up" : "flat"}
                />
                <p className="text-xs text-slate-500">{occupancyHint}</p>
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm font-medium text-slate-700">
                Today&apos;s Footfall
              </p>
              <p className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
                {comparisonLoading
                  ? "..."
                  : comparison.data
                    ? formatNumber(comparison.data.footfallToday)
                    : "—"}
              </p>
              <ComparisonTrend
                change={footfallChange}
                fallbackText={
                  comparisonLoading
                    ? "Loading..."
                    : comparison.status === "error"
                      ? "Data unavailable"
                      : "vs same time yesterday"
                }
              />
            </div>
          </div>

          <section className="rounded-xl border border-slate-200/80 bg-white p-5">
            <p className="text-sm font-medium text-slate-700">Avg Dwell Time</p>
            <p className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
              {comparisonLoading
                ? "..."
                : comparison.data
                  ? formatDwellDuration(comparison.data.dwellToday)
                  : "—"}
            </p>
            <ComparisonTrend
              change={dwellChange}
              fallbackText={
                comparisonLoading
                  ? "Loading..."
                  : comparison.status === "error"
                    ? "Data unavailable"
                    : "vs same time yesterday"
              }
            />
          </section>
        </div>
      </section>

      <OccupancyChart
        buckets={mergedBuckets}
        timezone={site.timezone}
        status={liveBuckets.length > 0 ? "ready" : occupancy.status}
        error={occupancy.error}
        onRetry={occupancy.retry}
      />

      <DemographicsCharts
        buckets={demographics.buckets}
        timezone={site.timezone}
        status={demographics.status}
        error={demographics.error}
        onRetry={demographics.retry}
      />

      <AlertsPanel />
    </main>
  );
}
