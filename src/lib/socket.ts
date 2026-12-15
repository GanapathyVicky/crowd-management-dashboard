"use client";

import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";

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
  getSocket()?.connect();
}

export function disconnectSocket(): void {
  socket?.disconnect();
}
