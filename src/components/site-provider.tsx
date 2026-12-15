"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { getSites } from "@/lib/api/client";
import type { Site } from "@/types/api";

interface SiteContextValue {
  site: Site | null;
  siteId: string | null;
  isLoading: boolean;
  isEmpty: boolean;
  error: string | null;
  retry: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({
  children,
  enabled = true,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  const [site, setSite] = useState<Site | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEmpty, setIsEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    getSites()
      .then((sites) => {
        if (!active) return;

        if (sites.length === 0) {
          setSite(null);
          setIsEmpty(true);
          setError(null);
          return;
        }

        setSite(sites[0]);
        setIsEmpty(false);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setSite(null);
        setIsEmpty(false);
        setError("Unable to load sites.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setIsEmpty(false);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  return (
    <SiteContext.Provider
      value={{
        site,
        siteId: site?.siteId ?? null,
        isLoading,
        isEmpty,
        error,
        retry,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);

  if (!context) {
    throw new Error("useSite must be used inside SiteProvider");
  }

  return context;
}
