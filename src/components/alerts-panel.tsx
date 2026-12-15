"use client";

import { useSocket } from "@/components/socket-provider";

function severityStyles(severity: string) {
  const value = severity.toLowerCase();

  if (value === "critical" || value === "high") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }

  if (value === "medium" || value === "warning" || value === "warn") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (value === "low" || value === "info") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  return "border-indigo-200 bg-indigo-50 text-indigo-700";
}

export default function AlertsPanel() {
  const { alerts } = useSocket();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-slate-900">Recent Alerts</h2>
        <p className="text-xs text-slate-500">Latest 20 alerts</p>
      </div>

      {alerts.length === 0 ? (
        <div className="p-6 text-center">
          <p className="text-sm text-slate-500">No alerts yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  {alert.action}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {alert.zone} · {alert.site}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 self-start rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${severityStyles(alert.severity)}`}
              >
                {alert.severity}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
