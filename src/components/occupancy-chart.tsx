"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";
import { DateTime } from "luxon";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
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
  return DateTime.fromMillis(utc, { zone: timezone }).toFormat("H:mm");
}

function formatValue(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

function LiveBadgeLabel({
  viewBox,
}: {
  viewBox?: { x?: number; y?: number };
}) {
  const x = viewBox?.x ?? 0;
  const y = viewBox?.y ?? 0;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-11} y={-22} width={22} height={36} rx={4} fill="#991b1b" />
      <text
        x={0}
        y={-4}
        fill="#ffffff"
        fontSize={9}
        fontWeight={700}
        letterSpacing="0.08em"
        textAnchor="middle"
        dominantBaseline="central"
        transform="rotate(-90, 0, -4)"
      >
        LIVE
      </text>
    </g>
  );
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
    <section className="rounded-xl border border-slate-200/80 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-semibold text-slate-800">{title}</h2>
          <span className="text-xs text-slate-400">{timezone}</span>
        </div>
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b8d8b]" />
          Occupancy
        </span>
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
      <ChartShell title="Overall Occupancy" timezone={timezone}>
        <div className="mt-5 h-[300px] animate-pulse rounded-xl bg-slate-100" />
      </ChartShell>
    );
  }

  if (status === "error") {
    return (
      <ChartShell title="Overall Occupancy" timezone={timezone}>
        <div className="mt-5 flex h-[300px] flex-col items-center justify-center rounded-xl border border-rose-100 bg-rose-50 p-6 text-center">
          <p className="text-sm font-semibold text-rose-800">
            {error ?? "Unable to load occupancy data."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            Try again
          </button>
        </div>
      </ChartShell>
    );
  }

  if (chartData.length === 0) {
    return (
      <ChartShell title="Overall Occupancy" timezone={timezone}>
        <div className="mt-5 flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-500">
            No occupancy data for today yet.
          </p>
        </div>
      </ChartShell>
    );
  }

  const latestPoint = chartData[chartData.length - 1];

  return (
    <ChartShell title="Overall Occupancy" timezone={timezone}>
      <div
        className="mt-4 h-[310px] w-full min-w-0"
        role="img"
        aria-label="Overall occupancy by local time"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 28, right: 16, bottom: 22, left: 10 }}
          >
            <defs>
              <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b8d8b" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#3b8d8b" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              minTickGap={24}
              interval="preserveStartEnd"
              label={{
                value: "Time",
                position: "insideBottom",
                offset: -14,
                fill: "#475569",
                fontSize: 12,
                fontWeight: 500,
              }}
            />
            <YAxis
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              tickFormatter={(value: number) => formatValue(value)}
              width={48}
              label={{
                value: "Count",
                angle: -90,
                position: "insideLeft",
                offset: 2,
                fill: "#475569",
                fontSize: 12,
                fontWeight: 500,
              }}
            />
            <Tooltip
              cursor={{ stroke: "#94a3b8", strokeWidth: 1 }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as ChartPoint | undefined;

                if (!active || !point) return null;

                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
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
              stroke="#3b8d8b"
              strokeWidth={2}
              fill="url(#occupancyFill)"
              dot={false}
              activeDot={{ r: 4, fill: "#0d9488" }}
              isAnimationActive={false}
            />
            {latestPoint ? (
              <ReferenceLine
                x={latestPoint.time}
                stroke="#991b1b"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={<LiveBadgeLabel />}
              />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
