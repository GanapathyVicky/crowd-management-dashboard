"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";
import { DateTime } from "luxon";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SectionStatus } from "@/hooks/use-dashboard-data";
import type { OccupancyBucket } from "@/types/api";

interface ChartPoint {
  time: string;
  avg: number;
}

function formatLocalTime(utc: number, timezone: string) {
  return DateTime.fromMillis(utc, { zone: timezone }).toFormat("HH:mm");
}

function formatValue(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

function ChartShell({
  title,
  timezone,
  children,
}: {
  title: string;
  timezone: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500">
          Average people per hour · local time ({timezone})
        </p>
      </div>
      {children}
    </section>
  );
}

export default function OccupancyChart({
  buckets,
  timezone,
  status,
  error,
  onRetry,
}: {
  buckets: OccupancyBucket[];
  timezone: string;
  status: SectionStatus;
  error: string | null;
  onRetry: () => void;
}) {
  const chartData = useMemo<ChartPoint[]>(
    () =>
      buckets.map((bucket) => ({
        time: formatLocalTime(bucket.utc, timezone),
        avg: bucket.avg,
      })),
    [buckets, timezone],
  );

  if (status === "idle" || status === "loading") {
    return (
      <ChartShell title="Occupancy Over Time" timezone={timezone}>
        <div className="mt-5 h-[300px] animate-pulse rounded-xl bg-slate-100" />
      </ChartShell>
    );
  }

  if (status === "error") {
    return (
      <ChartShell title="Occupancy Over Time" timezone={timezone}>
        <div className="mt-5 flex h-[300px] flex-col items-center justify-center rounded-xl border border-rose-100 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-800">
            {error ?? "Unable to load occupancy data."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
          >
            Try again
          </button>
        </div>
      </ChartShell>
    );
  }

  if (chartData.length === 0) {
    return (
      <ChartShell title="Occupancy Over Time" timezone={timezone}>
        <div className="mt-5 flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-500">
            No occupancy data for today yet.
          </p>
        </div>
      </ChartShell>
    );
  }

  return (
    <ChartShell title="Occupancy Over Time" timezone={timezone}>
      <div
        className="mt-5 h-[300px] w-full min-w-0"
        role="img"
        aria-label="Occupancy by local time"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 8, bottom: 0, left: 0 }}
          >
            <defs>
              <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              minTickGap={24}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              tickFormatter={(value: number) => formatValue(value)}
              width={44}
            />
            <Tooltip
              cursor={{ stroke: "#a5b4fc", strokeWidth: 1 }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as ChartPoint | undefined;

                if (!active || !point) return null;

                return (
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
                    <p className="text-xs text-slate-500">{point.time}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {formatValue(point.avg)} people
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="avg"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#occupancyFill)"
              dot={false}
              activeDot={{ r: 4, fill: "#6366f1" }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
