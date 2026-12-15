"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";
import { DateTime } from "luxon";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SectionStatus } from "@/hooks/use-dashboard-data";
import type { DemographicsBucket } from "@/types/api";

type GenderKey = "male" | "female";

interface Gender {
  key: GenderKey;
  label: string;
  color: string;
}

interface DemographicsPoint {
  time: string;
  male: number;
  female: number;
}

interface DonutDatum {
  name: string;
  value: number;
  color: string;
}

const GENDERS: Gender[] = [
  { key: "male", label: "Male", color: "#3b8d8b" },
  { key: "female", label: "Female", color: "#8fd3cf" },
];

function formatLocalTime(utc: number, timezone: string) {
  return DateTime.fromMillis(utc, { zone: timezone }).toFormat("H:mm");
}

function formatValue(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white p-5">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-[15px] font-semibold text-slate-800">{title}</h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function GenderLegend() {
  return (
    <div className="mt-3 flex items-center justify-center gap-5">
      {GENDERS.map((gender) => (
        <span
          key={gender.key}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: gender.color }}
          />
          {gender.label}
        </span>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <div className="h-[260px] animate-pulse rounded-xl bg-slate-100" />;
}

function ChartMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
      <p className="text-sm text-slate-500">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
        >
          Try again
        </button>
      ) : null}
    </div>
  );
}

export default function DemographicsCharts({
  buckets,
  timezone,
  status,
  error,
  onRetry,
}: {
  buckets: DemographicsBucket[];
  timezone: string;
  status: SectionStatus;
  error: string | null;
  onRetry: () => void;
}) {
  const series = useMemo<DemographicsPoint[]>(
    () =>
      buckets.map((bucket) => ({
        time: formatLocalTime(bucket.utc, timezone),
        male: bucket.male,
        female: bucket.female,
      })),
    [buckets, timezone],
  );

  const donutData = useMemo<DonutDatum[]>(
    () =>
      GENDERS.map((gender) => ({
        name: gender.label,
        value: series.reduce((sum, point) => sum + point[gender.key], 0),
        color: gender.color,
      })),
    [series],
  );

  const total = donutData.reduce((sum, item) => sum + item.value, 0);
  const isEmpty = series.length === 0 || total === 0;

  let state: ReactNode = null;

  if (status === "idle" || status === "loading") {
    state = <ChartSkeleton />;
  } else if (status === "error") {
    state = (
      <ChartMessage
        message={error ?? "Unable to load demographics data."}
        onRetry={onRetry}
      />
    );
  } else if (isEmpty) {
    state = <ChartMessage message="No demographics data for today yet." />;
  }

  return (
    <section className="space-y-3">
      <h2 className="text-[15px] font-semibold text-slate-800">Demographics</h2>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Chart of Demographics"
          subtitle="Share of counted people today"
        >
          {state ?? (
            <>
              <div
                className="relative h-[260px] w-full min-w-0"
                role="img"
                aria-label="Male versus female donut chart"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={68}
                      outerRadius={104}
                      paddingAngle={3}
                      cornerRadius={6}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {donutData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        const item = payload?.[0]?.payload as
                          | DonutDatum
                          | undefined;

                        if (!active || !item) return null;

                        return (
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
                            <p className="text-xs text-slate-500">{item.name}</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">
                              {formatValue(item.value)} people
                            </p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-slate-500">Total Crowd</span>
                  <span className="text-2xl font-bold text-slate-900">
                    {formatValue(total)}
                  </span>
                </div>
              </div>
              <GenderLegend />
            </>
          )}
        </ChartCard>

        <ChartCard
          title="Demographics Analysis"
          subtitle={`Hourly counts · local time (${timezone})`}
        >
          {state ?? (
            <>
              <div
                className="h-[260px] w-full min-w-0"
                role="img"
                aria-label="Male versus female time-series chart"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={series}
                    margin={{ top: 10, right: 12, bottom: 20, left: 10 }}
                  >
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
                        offset: -12,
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
                        const point = payload?.[0]?.payload as
                          | DemographicsPoint
                          | undefined;

                        if (!active || !point) return null;

                        return (
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
                            <p className="text-xs text-slate-500">{point.time}</p>
                            <div className="mt-2 space-y-1">
                              {GENDERS.map((gender) => (
                                <div
                                  key={gender.key}
                                  className="flex items-center gap-2 text-xs text-slate-600"
                                >
                                  <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: gender.color }}
                                  />
                                  <span>{gender.label}</span>
                                  <span className="ml-auto font-semibold text-slate-900">
                                    {formatValue(point[gender.key])}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }}
                    />
                    {GENDERS.map((gender) => (
                      <Area
                        key={gender.key}
                        type="monotone"
                        dataKey={gender.key}
                        stroke={gender.color}
                        fill={gender.color}
                        fillOpacity={0.14}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, fill: gender.color }}
                        isAnimationActive={false}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <GenderLegend />
            </>
          )}
        </ChartCard>
      </div>
    </section>
  );
}
