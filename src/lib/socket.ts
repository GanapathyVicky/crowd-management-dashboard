"use client";

import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { readToken } from "@/auth/session";

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  const url = process.env.NEXT_PUBLIC_SOCKET_URL;

  if (!url) return null;

  if (!socket) {
    socket = io(url, {
      transports: ["websocket"],
      autoConnect: false,
    });
  }

  return socket;
}

export function connectSocket(): void {
  const socket = getSocket();
  if (!socket) return;

  const token = readToken();
  socket.auth = token
    ? { token, Authorization: `Bearer ${token}` }
    : {};

  if (socket.connected) {
    socket.disconnect();
  }
  socket.connect();
}

export function disconnectSocket(): void {
  socket?.disconnect();
}
