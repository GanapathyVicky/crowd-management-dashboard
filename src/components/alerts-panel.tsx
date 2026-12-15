"use client";

import { DateTime } from "luxon";
import { useSite } from "@/components/site-provider";
import { useSocket } from "@/components/socket-provider";

function severityStyles(severity: string) {
  const value = severity.toLowerCase();

  if (value === "critical" || value === "high") {
    return "bg-red-600 text-white";
  }

  if (value === "medium" || value === "warning" || value === "warn") {
    return "bg-amber-500 text-white";
  }

  if (value === "low" || value === "info") {
    return "bg-emerald-500 text-white";
  }

  return "bg-slate-600 text-white";
}

function formatAlertTimestamp(receivedAt: number, timezone?: string) {
  const dt = timezone
    ? DateTime.fromMillis(receivedAt, { zone: timezone })
    : DateTime.fromMillis(receivedAt);
  if (!dt.isValid) return "";
  return dt.toFormat("MMMM dd yyyy  HH:mm");
}

function ConnectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-rose-800">
        Live connection unavailable.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="self-start rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
      >
        Try again
      </button>
    </div>
  );
}

export default function AlertsPanel() {
  const { site } = useSite();
  const { alerts, status, retry, openAlerts } = useSocket();

  return (
    <section className="rounded-xl border border-slate-200/80 bg-white">
      <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-[15px] font-semibold text-slate-800">
          Recent Alerts
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">Latest 5 alerts</span>
          {alerts.length > 5 ? (
            <button
              type="button"
              onClick={openAlerts}
              className="text-xs font-semibold text-teal-700 transition hover:text-teal-800 hover:underline"
            >
              View all
            </button>
          ) : null}
        </div>
      </div>

      <div className="space-y-4 p-4">
        {status === "unconfigured" ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            Live alerts require{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] text-slate-800">
              NEXT_PUBLIC_SOCKET_URL
            </code>{" "}
            to be configured.
          </div>
        ) : null}

        {status === "disconnected" ? <ConnectionError onRetry={retry} /> : null}

        {alerts.length === 0 ? (
          status === "connecting" ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="h-12 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-500">No alerts yet.</p>
            </div>
          )
        ) : (
          <ul className="space-y-2.5">
            {alerts.slice(0, 5).map((alert, index) => (
              <li
                key={alert.id}
                className={`flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                  index === 0
                    ? "border-teal-200 bg-teal-50/70"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">
                    {formatAlertTimestamp(alert.receivedAt, site?.timezone)}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {alert.action}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {alert.zone} · {alert.site}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 self-start rounded px-2.5 py-0.5 text-xs font-semibold capitalize sm:self-center ${severityStyles(alert.severity)}`}
                >
                  {alert.severity}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
