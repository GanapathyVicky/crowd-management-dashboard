"use client";

import { useCallback, useEffect, useState } from "react";
import { getDwell, getFootfall, getOccupancy } from "@/lib/api/client";
import { getDashboardRanges } from "@/lib/time-ranges";
import type { Site } from "@/types/api";

export interface DashboardData {
  liveOccupancy: number | null;
  footfallToday: number;
  footfallYesterday: number;
  dwellToday: number;
  dwellYesterday: number;
}

type DashboardStatus = "idle" | "loading" | "ready" | "error";

export function useDashboardData(site: Site | null) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [status, setStatus] = useState<DashboardStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!site) return;

    let active = true;

    Promise.resolve()
      .then(() => {
        setStatus("loading");
        setError(null);

        const ranges = getDashboardRanges(site.siteId, site.timezone);

        return Promise.all([
          getOccupancy(ranges.today),
          getFootfall(ranges.today),
          getFootfall(ranges.yesterday),
          getDwell(ranges.today),
          getDwell(ranges.yesterday),
        ]);
      })
      .then(
        ([
          occupancy,
          footfallToday,
          footfallYesterday,
          dwellToday,
          dwellYesterday,
        ]) => {
          if (!active) return;

          const latestBucket = occupancy.buckets[occupancy.buckets.length - 1];

          setData({
            liveOccupancy: latestBucket ? latestBucket.avg : null,
            footfallToday: footfallToday.footfall,
            footfallYesterday: footfallYesterday.footfall,
            dwellToday: dwellToday.avgDwellMinutes,
            dwellYesterday: dwellYesterday.avgDwellMinutes,
          });
          setStatus("ready");
        },
      )
      .catch(() => {
        if (!active) return;
        setData(null);
        setError("Unable to load dashboard data.");
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [site, reloadKey]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, status, error, retry };
}
