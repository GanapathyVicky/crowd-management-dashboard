"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { getSites } from "@/lib/api/client";
import type { Site } from "@/types/api";

interface SiteContextValue {
  sites: Site[];
  site: Site | null;
  siteId: string | null;
  selectSite: (siteId: string) => void;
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
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEmpty, setIsEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    getSites()
      .then((loadedSites) => {
        if (!active) return;

        if (loadedSites.length === 0) {
          setSites([]);
          setSelectedSiteId(null);
          setIsEmpty(true);
          setError(null);
          return;
        }

        setSites(loadedSites);
        setSelectedSiteId((current) =>
          current && loadedSites.some((item) => item.siteId === current)
            ? current
            : loadedSites[0].siteId,
        );
        setIsEmpty(false);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setSites([]);
        setSelectedSiteId(null);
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

  const selectSite = useCallback((nextSiteId: string) => {
    setSelectedSiteId(nextSiteId);
  }, []);

  const site = useMemo(() => {
    if (sites.length === 0) return null;
    return sites.find((item) => item.siteId === selectedSiteId) ?? sites[0];
  }, [sites, selectedSiteId]);

  return (
    <SiteContext.Provider
      value={{
        sites,
        site,
        siteId: site?.siteId ?? null,
        selectSite,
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
