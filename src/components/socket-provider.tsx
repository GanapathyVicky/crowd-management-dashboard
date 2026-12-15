"use client";

import {
  createContext,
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

export type SocketStatus = "connected" | "connecting" | "disconnected";

interface SocketContextValue {
  status: SocketStatus;
  alerts: AlertItem[];
}

const SocketContext = createContext<SocketContextValue | null>(null);

function normalizeAlert(payload: unknown): AlertEvent | null {
  if (!payload || typeof payload !== "object") return null;

  const value = payload as Partial<AlertEvent>;

  if (
    typeof value.action !== "string" ||
    typeof value.zone !== "string" ||
    typeof value.site !== "string" ||
    typeof value.severity !== "string"
  ) {
    return null;
  }

  return {
    action: value.action,
    zone: value.zone,
    site: value.site,
    severity: value.severity,
  };
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const { token, isReady } = useAuth();
  const [status, setStatus] = useState<SocketStatus>("disconnected");
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const alertId = useRef(0);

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

      alertId.current += 1;
      setAlerts((current) =>
        [{ ...event, id: alertId.current }, ...current].slice(0, 20),
      );
      toast(`${event.action} · ${event.zone}`, {
        description: `${event.site} · ${event.severity}`,
      });
    };

    socket.on("alert", onAlert);

    return () => {
      socket.off("alert", onAlert);
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;

    if (!token || !getSocket()) {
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

  const value = useMemo(() => ({ status, alerts }), [status, alerts]);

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
  };

  const styles: Record<SocketStatus, string> = {
    connected: "bg-emerald-50 text-emerald-700",
    connecting: "bg-amber-50 text-amber-700",
    disconnected: "bg-slate-100 text-slate-600",
  };

  const dots: Record<SocketStatus, string> = {
    connected: "bg-emerald-500",
    connecting: "bg-amber-500",
    disconnected: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      aria-live="polite"
    >
      <span className={`h-2 w-2 rounded-full ${dots[status]}`} />
      {labels[status]}
    </span>
  );
}
