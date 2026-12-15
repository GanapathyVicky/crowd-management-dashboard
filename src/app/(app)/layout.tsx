"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DateTime } from "luxon";
import { useAuth } from "@/auth/auth-context";
import {
  KloudspotLogo,
  SidebarMeshBackground,
} from "@/components/kloudspot-logo";
import { SiteProvider, useSite } from "@/components/site-provider";
import {
  ConnectionStatus,
  SocketProvider,
  useSocket,
} from "@/components/socket-provider";

const navigation = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 10.5 12 3l9 7.5M5.5 9.5V20h13V9.5M9.5 20v-5.5h5V20"
        />
      </svg>
    ),
  },
  {
    href: "/entries",
    label: "Crowd Entries",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.5 8.5h3.5m-3.5 0v3.5m0-3.5 7 7m0 0V12m0 3.5H12"
        />
      </svg>
    ),
  },
];

function severityBadge(severity: string) {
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

function Sidebar({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onClose,
  onLogout,
}: {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onClose?: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(180deg,#20292d_0%,#153437_48%,#0a4a4a_100%)] text-white">
      <SidebarMeshBackground />

      <div
        className={`relative z-10 flex h-16 items-center px-4 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!collapsed ? <KloudspotLogo /> : null}

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        ) : onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        ) : null}
      </div>

      <nav
        className="relative z-10 flex-1 space-y-1.5 py-4"
        aria-label="Main navigation"
      >
        {navigation.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`relative mx-3 flex items-center gap-3 rounded-md py-2.5 text-sm font-medium transition ${
                collapsed ? "justify-center px-2" : "px-3.5"
              } ${
                isActive
                  ? "bg-white/25 text-white shadow-xs"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 -left-3 w-1 rounded-r bg-white"
                />
              ) : null}
              <span className="shrink-0">{item.icon}</span>
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>

      <div className="relative z-10 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          className={`flex w-full items-center gap-3 rounded-md py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white ${
            collapsed ? "justify-center px-2" : "px-3.5"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              d="M12 3v8m5.657-4.657a8 8 0 1 1-11.314 0"
            />
          </svg>
          {!collapsed ? <span>Logout</span> : null}
        </button>
      </div>
    </div>
  );
}

function SiteSelector() {
  const { sites, site, selectSite, isLoading } = useSite();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const label = isLoading
    ? "Loading site..."
    : site
      ? site.name
      : "No sites";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (sites.length > 0) setOpen((prev) => !prev);
        }}
        disabled={sites.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-default disabled:opacity-70"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4 shrink-0 text-slate-600"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21s6-5.25 6-10.5a6 6 0 1 0-12 0C6 15.75 12 21 12 21Z"
          />
          <circle cx="12" cy="10.5" r="2" />
        </svg>
        <span className="max-w-[160px] truncate sm:max-w-[220px]">
          {label}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4 shrink-0 text-slate-500"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && sites.length > 0 ? (
        <ul
          role="listbox"
          aria-label="Select site"
          className="absolute left-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          {sites.map((item) => {
            const selected = item.siteId === site?.siteId;
            return (
              <li key={item.siteId} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    selectSite(item.siteId);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    selected
                      ? "bg-teal-50 font-semibold text-teal-800"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate">{item.name}</span>
                    <span className="block truncate text-xs font-normal text-slate-500">
                      {item.city}, {item.country}
                    </span>
                  </span>
                  {selected ? (
                    <span className="ml-2 h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function HeaderActions({ onLogout }: { onLogout: () => void }) {
  const { site } = useSite();
  const {
    alerts,
    status,
    retry,
    alertsOpen,
    closeAlerts,
    toggleAlerts,
  } = useSocket();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [lastSeenAlertId, setLastSeenAlertId] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState("all");
  const userRef = useRef<HTMLDivElement>(null);

  // While the drawer is open, the newest alert counts as seen,
  // so the badge only counts alerts that arrive after it closes.
  useEffect(() => {
    if (!alertsOpen) return;
    queueMicrotask(() => setLastSeenAlertId(alerts[0]?.id ?? null));
  }, [alerts, alertsOpen]);

  const lastSeenIndex = lastSeenAlertId
    ? alerts.findIndex((alert) => alert.id === lastSeenAlertId)
    : -1;
  const unreadCount = lastSeenIndex >= 0 ? lastSeenIndex : alerts.length;

  const severities = useMemo(
    () =>
      Array.from(new Set(alerts.map((alert) => alert.severity.toLowerCase()))),
    [alerts],
  );
  const visibleAlerts =
    severityFilter === "all"
      ? alerts
      : alerts.filter(
          (alert) => alert.severity.toLowerCase() === severityFilter,
        );

  useEffect(() => {
    if (!alertsOpen && !userMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        userMenuOpen &&
        userRef.current &&
        !userRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeAlerts();
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [alertsOpen, userMenuOpen, closeAlerts]);

  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5">
      <div className="hidden sm:block">
        <ConnectionStatus />
      </div>

      <div>
        <button
          type="button"
          onClick={() => {
            toggleAlerts();
            setUserMenuOpen(false);
          }}
          aria-label={`Notifications (${unreadCount} unread alerts)`}
          aria-expanded={alertsOpen}
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0h6Z"
            />
          </svg>
          {unreadCount > 0 ? (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </button>

        {alertsOpen ? (
          <>
            <button
              type="button"
              aria-label="Close alerts drawer"
              onClick={() => closeAlerts()}
              className="fixed inset-x-0 bottom-0 top-16 z-40 bg-slate-950/35 backdrop-blur-[1px] sm:inset-y-0"
            />
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Alerts"
              className="fixed bottom-0 right-0 top-16 z-50 flex w-full max-w-[360px] flex-col rounded-l-2xl border-l border-slate-200 bg-white shadow-2xl sm:top-0"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-slate-900">
                    Alerts
                  </h2>
                  <ConnectionStatus />
                </div>
                <button
                  type="button"
                  onClick={() => closeAlerts()}
                  aria-label="Close alerts drawer"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              {alerts.length > 0 ? (
                <div
                  className="flex flex-wrap gap-1.5 px-4 pb-3"
                  aria-label="Filter alerts by severity"
                >
                  {["all", ...severities].map((severity) => (
                    <button
                      key={severity}
                      type="button"
                      onClick={() => setSeverityFilter(severity)}
                      aria-pressed={severityFilter === severity}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize transition ${
                        severityFilter === severity
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {severity}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-5">
                {status === "unconfigured" ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                    Live socket URL is not configured.
                  </div>
                ) : null}

                {status === "disconnected" ? (
                  <div className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                    <span>Live connection offline</span>
                    <button
                      type="button"
                      onClick={retry}
                      className="font-semibold underline"
                    >
                      Retry
                    </button>
                  </div>
                ) : null}

                {alerts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center">
                    <p className="text-sm text-slate-500">No live alerts yet.</p>
                  </div>
                ) : visibleAlerts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center">
                    <p className="text-sm capitalize text-slate-500">
                      No {severityFilter} alerts.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {visibleAlerts.map((alert, index) => (
                      <li
                        key={alert.id}
                        className={`rounded-xl border p-3.5 transition ${
                          index === 0
                            ? "border-teal-200 bg-teal-50/70"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <p className="text-[11px] text-slate-500">
                          {formatAlertTimestamp(
                            alert.receivedAt,
                            site?.timezone,
                          )}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {alert.action}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1 text-xs text-slate-600">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              className="h-3.5 w-3.5 shrink-0 text-slate-500"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 21s6-5.25 6-10.5a6 6 0 1 0-12 0C6 15.75 12 21 12 21Z"
                              />
                              <circle cx="12" cy="10.5" r="2" />
                            </svg>
                            <span className="truncate">
                              {alert.zone}
                              {alert.site ? ` · ${alert.site}` : ""}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold capitalize ${severityBadge(alert.severity)}`}
                          >
                            {alert.severity}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </>
        ) : null}
      </div>

      <div ref={userRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setUserMenuOpen((prev) => !prev);
            closeAlerts();
          }}
          aria-label="Account menu"
          aria-expanded={userMenuOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-semibold text-white ring-2 ring-slate-100 transition hover:bg-teal-700"
        >
          CS
        </button>

        {userMenuOpen ? (
          <div className="absolute right-0 z-50 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-700"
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
                  d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"
                />
              </svg>
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const { isReady, token, signOut } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (isReady && !token) {
      router.replace("/login");
    }
  }, [isReady, token, router]);

  const isAuthenticated = isReady && Boolean(token);

  function handleLogout() {
    signOut();
    router.replace("/login");
  }

  return (
    <SiteProvider enabled={isAuthenticated}>
      <SocketProvider>
        <div className="flex min-h-dvh bg-[#f6f7f9] text-slate-900">
          <aside
            className={`hidden shrink-0 transition-[width] duration-200 lg:block ${
              sidebarCollapsed ? "w-[72px]" : "w-56"
            }`}
          >
            <div className="sticky top-0 h-dvh">
              <Sidebar
                collapsed={sidebarCollapsed}
                onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
                onLogout={handleLogout}
              />
            </div>
          </aside>

          {menuOpen ? (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
            />
          ) : null}

          {menuOpen ? (
            <aside className="fixed inset-y-0 left-0 z-50 w-60 lg:hidden">
              <Sidebar
                onNavigate={() => setMenuOpen(false)}
                onClose={() => setMenuOpen(false)}
                onLogout={handleLogout}
              />
            </aside>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={menuOpen}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </button>

                <span className="truncate text-[15px] font-medium text-slate-800">
                  Crowd Solutions
                </span>

                <span
                  aria-hidden="true"
                  className="hidden h-5 w-px bg-slate-200 sm:block"
                />

                <SiteSelector />
              </div>

              <HeaderActions onLogout={handleLogout} />
            </header>

            <div className="flex-1 p-4 sm:p-6">{children}</div>
          </div>
        </div>
      </SocketProvider>
    </SiteProvider>
  );
}
