"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/auth/auth-context";
import {
  connectSocket,
  disconnectSocket,
  getSocket,
} from "@/lib/socket";
import type { AlertEvent, AlertItem } from "@/types/socket";

export type SocketStatus =
  | "connected"
  | "connecting"
  | "disconnected"
  | "unconfigured";

interface SocketContextValue {
  status: SocketStatus;
  alerts: AlertItem[];
  retry: () => void;
  alertsOpen: boolean;
  openAlerts: () => void;
  closeAlerts: () => void;
  toggleAlerts: () => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

function normalizeAlert(payload: unknown): AlertEvent | null {
  if (!payload || typeof payload !== "object") return null;

  const value = payload as Record<string, unknown>;
  const action =
    typeof value.action === "string"
      ? value.action
      : typeof value.direction === "string"
        ? value.direction
        : null;
  const zone =
    typeof value.zone === "string"
      ? value.zone
      : typeof value.zoneName === "string"
        ? value.zoneName
        : null;
  const site =
    typeof value.site === "string"
      ? value.site
      : typeof value.siteName === "string"
        ? value.siteName
        : null;
  const severity = typeof value.severity === "string" ? value.severity : null;
  const eventId =
    typeof value.eventId === "string" && value.eventId
      ? value.eventId
      : undefined;

  if (!action || !zone || !site || !severity) return null;

  return {
    action,
    zone,
    site,
    severity,
    ...(eventId ? { eventId } : {}),
  };
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const { token, isReady } = useAuth();
  const [status, setStatus] = useState<SocketStatus>("disconnected");
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const alertId = useRef(0);
  const seenAlertIds = useRef<Set<string>>(new Set());
  const [alertsOpen, setAlertsOpen] = useState(false);

  const openAlerts = useCallback(() => setAlertsOpen(true), []);
  const closeAlerts = useCallback(() => setAlertsOpen(false), []);
  const toggleAlerts = useCallback(() => setAlertsOpen((prev) => !prev), []);

  useEffect(() => {
    const socket = getSocket();

    if (!socket) return;

    const onConnect = () => setStatus("connected");
    const onDisconnect = () => setStatus("disconnected");
    const onError = () => setStatus("disconnected");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onError);
    };
  }, []);

  useEffect(() => {
    const socket = getSocket();

    if (!socket) return;

    const onAlert = (payload: unknown) => {
      const event = normalizeAlert(payload);

      if (!event) return;

      // Capture the id and timestamp now, before setAlerts. Reading
      // alertId.current inside the updater made batched events reuse
      // the latest value, producing duplicate React keys.
      const receivedAt = Date.now();
      alertId.current += 1;
      const id = event.eventId ?? `${receivedAt}-${alertId.current}`;

      if (seenAlertIds.current.has(id)) return;
      seenAlertIds.current.add(id);
      while (seenAlertIds.current.size > 200) {
        const oldest = seenAlertIds.current.values().next().value;
        if (!oldest) break;
        seenAlertIds.current.delete(oldest);
      }

      setAlerts((current) =>
        current.some((alert) => alert.id === id)
          ? current
          : [{ ...event, id, receivedAt }, ...current].slice(0, 20),
      );
      // Routine entry/exit events arrive every second while the
      // simulation runs. They still land in the bell drawer and the
      // Recent Alerts panel, but only urgent severities interrupt
      // with a toast — otherwise notifications repeat forever.
      const severity = event.severity.toLowerCase();
      if (severity === "critical" || severity === "high") {
        toast(`${event.action} · ${event.zone}`, {
          description: `${event.site} · ${event.severity}`,
          action: { label: "View", onClick: openAlerts },
        });
      }
    };

    socket.on("alert", onAlert);

    return () => {
      socket.off("alert", onAlert);
    };
  }, [openAlerts]);

  useEffect(() => {
    if (!isReady) return;

    if (!getSocket()) {
      disconnectSocket();
      queueMicrotask(() => setStatus("unconfigured"));
      return;
    }

    if (!token) {
      disconnectSocket();
      queueMicrotask(() => setStatus("disconnected"));
      return;
    }

    queueMicrotask(() => setStatus("connecting"));
    connectSocket();
  }, [isReady, token]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  const retry = useCallback(() => {
    if (!getSocket()) return;

    queueMicrotask(() => setStatus("connecting"));
    connectSocket();
  }, []);

  const value = useMemo(
    () => ({
      status,
      alerts,
      retry,
      alertsOpen,
      openAlerts,
      closeAlerts,
      toggleAlerts,
    }),
    [status, alerts, retry, alertsOpen, openAlerts, closeAlerts, toggleAlerts],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket(): SocketContextValue {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error("useSocket must be used inside SocketProvider");
  }

  return context;
}

export function ConnectionStatus() {
  const { status } = useSocket();

  const labels: Record<SocketStatus, string> = {
    connected: "Live",
    connecting: "Connecting",
    disconnected: "Offline",
    unconfigured: "Live off",
  };

  const styles: Record<SocketStatus, string> = {
    connected: "bg-emerald-50 text-emerald-700",
    connecting: "bg-amber-50 text-amber-700",
    disconnected: "bg-slate-100 text-slate-600",
    unconfigured: "bg-slate-100 text-slate-500",
  };

  const dots: Record<SocketStatus, string> = {
    connected: "bg-emerald-500",
    connecting: "bg-amber-500",
    disconnected: "bg-slate-400",
    unconfigured: "bg-slate-300",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      aria-live="polite"
    >
      <span className={`h-2 w-2 rounded-full ${dots[status]}`} />
      {labels[status]}
    </span>
  );
}
