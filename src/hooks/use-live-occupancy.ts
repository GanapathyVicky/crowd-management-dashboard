"use client";

import { useEffect, useState } from "react";
import { DateTime } from "luxon";
import { getSocket } from "@/lib/socket";
import type { OccupancyBucket, Site } from "@/types/api";

export function useLiveOccupancy(site: Site | null) {
  const [buckets, setBuckets] = useState<OccupancyBucket[]>([]);

  useEffect(() => {
    queueMicrotask(() => setBuckets([]));

    if (!site) return;

    const socket = getSocket();

    if (!socket) return;

    const zoneIds = new Set(site.zones.map((zone) => zone.zoneId));

    const onLiveOccupancy = (payload: unknown) => {
      if (!payload || typeof payload !== "object") return;

      const event = payload as Record<string, unknown>;
      const avg =
        typeof event.avg === "number"
          ? event.avg
          : typeof event.siteOccupancy === "number"
            ? event.siteOccupancy
            : typeof event.zoneOccupancy === "number"
              ? event.zoneOccupancy
              : null;

      if (avg === null || !Number.isFinite(avg)) return;

      const matchesSite = event.siteId === site.siteId;
      const matchesZone =
        typeof event.zoneId === "string" && zoneIds.has(event.zoneId);

      if (!matchesSite && !matchesZone) return;

      const utc = typeof event.ts === "number" ? event.ts : Date.now();
      const bucket: OccupancyBucket = {
        utc,
        local: DateTime.fromMillis(utc, { zone: site.timezone }).toFormat("HH:mm"),
        avg,
      };

      setBuckets((current) => [...current, bucket].slice(-24));
    };

    socket.on("live_occupancy", onLiveOccupancy);

    return () => {
      socket.off("live_occupancy", onLiveOccupancy);
    };
  }, [site]);

  return buckets;
}
