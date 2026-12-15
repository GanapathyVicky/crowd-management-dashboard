"use client";

import { useCallback, useEffect, useState } from "react";
import { getEntries } from "@/lib/api/client";
import { getDashboardRanges } from "@/lib/time-ranges";
import type { EntryExitResponse } from "@/types/api";

export const ENTRIES_PAGE_SIZE = 50;

type EntriesStatus = "idle" | "loading" | "ready" | "error";

export function useEntries(
  siteId: string | null,
  timezone: string | null,
  pageNumber: number,
) {
  const [data, setData] = useState<EntryExitResponse | null>(null);
  const [status, setStatus] = useState<EntriesStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!siteId || !timezone) return;

    let active = true;

    Promise.resolve()
      .then(() => {
        setStatus("loading");
        setError(null);

        return getEntries({
          ...getDashboardRanges(siteId, timezone).today,
          pageNumber,
          pageSize: ENTRIES_PAGE_SIZE,
        });
      })
      .then((response) => {
        if (!active) return;
        setData(response);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setData(null);
        setError("Unable to load entries.");
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [siteId, timezone, pageNumber, reloadKey]);

  const retry = useCallback(() => {
    setStatus("loading");
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return { data, status, error, retry };
}
