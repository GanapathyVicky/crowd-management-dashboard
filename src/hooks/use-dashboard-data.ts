"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDemographics,
  getDwell,
  getFootfall,
  getOccupancy,
} from "@/lib/api/client";
import { getDashboardRanges } from "@/lib/time-ranges";
import type {
  DemographicsBucket,
  OccupancyBucket,
  Site,
} from "@/types/api";

export type SectionStatus = "idle" | "loading" | "ready" | "error";

export interface ComparisonData {
  footfallToday: number;
  footfallYesterday: number;
  dwellToday: number;
  dwellYesterday: number;
}

export function useOccupancyData(site: Site | null) {
  const [buckets, setBuckets] = useState<OccupancyBucket[]>([]);
  const [status, setStatus] = useState<SectionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!site) return;

    let active = true;

    Promise.resolve()
      .then(() => {
        setStatus("loading");
        setError(null);
        return getOccupancy(getDashboardRanges(site.siteId, site.timezone).today);
      })
      .then((response) => {
        if (!active) return;
        setBuckets(response.buckets);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setBuckets([]);
        setError("Unable to load occupancy data.");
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

  return { buckets, status, error, retry };
}

export function useComparisonData(site: Site | null) {
  const [data, setData] = useState<ComparisonData | null>(null);
  const [status, setStatus] = useState<SectionStatus>("idle");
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
          getFootfall(ranges.today),
          getFootfall(ranges.yesterday),
          getDwell(ranges.today),
          getDwell(ranges.yesterday),
        ]);
      })
      .then(
        ([footfallToday, footfallYesterday, dwellToday, dwellYesterday]) => {
          if (!active) return;

          setData({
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
        setError("Unable to load footfall and dwell data.");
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

export function useDemographicsData(site: Site | null) {
  const [buckets, setBuckets] = useState<DemographicsBucket[]>([]);
  const [status, setStatus] = useState<SectionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!site) return;

    let active = true;

    Promise.resolve()
      .then(() => {
        setStatus("loading");
        setError(null);
        return getDemographics(
          getDashboardRanges(site.siteId, site.timezone).today,
        );
      })
      .then((response) => {
        if (!active) return;
        setBuckets(response.buckets);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setBuckets([]);
        setError("Unable to load demographics data.");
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

  return { buckets, status, error, retry };
}
