"use client";

import axios from "axios";
import type {
  AnalyticsRequest,
  DemographicsResponse,
  DwellResponse,
  EntryExitRequest,
  EntryExitResponse,
  FootfallResponse,
  LoginRequest,
  LoginResponse,
  OccupancyResponse,
  SimStartResponse,
  SimStopResponse,
  Site,
} from "@/types/api";

const SESSION_STORAGE_KEY = "authToken";
const LOGIN_PATH = "auth/login";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

function saveSession(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, token);
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_STORAGE_KEY);
}

apiClient.interceptors.request.use((config) => {
  if (config.url === LOGIN_PATH) return config;

  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== LOGIN_PATH
    ) {
      clearSession();

      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        window.location.assign(
          new URL("/login", window.location.origin).toString(),
        );
      }
    }

    return Promise.reject(error);
  },
);

export async function login(body: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(LOGIN_PATH, body);
  saveSession(data.token);
  return data;
}

export async function getSites(): Promise<Site[]> {
  const { data } = await apiClient.get<Site[]>("sites");
  return data;
}

export async function getSite(siteId: string): Promise<Site> {
  const { data } = await apiClient.get<Site>(
    `sites/${encodeURIComponent(siteId)}`,
  );
  return data;
}

export async function getFootfall(
  body: AnalyticsRequest,
): Promise<FootfallResponse> {
  const { data } = await apiClient.post<FootfallResponse>(
    "analytics/footfall",
    body,
  );
  return data;
}

export async function getDwell(body: AnalyticsRequest): Promise<DwellResponse> {
  const { data } = await apiClient.post<DwellResponse>(
    "analytics/dwell",
    body,
  );
  return data;
}

export async function getOccupancy(
  body: AnalyticsRequest,
): Promise<OccupancyResponse> {
  const { data } = await apiClient.post<OccupancyResponse>(
    "analytics/occupancy",
    body,
  );
  return data;
}

export async function getDemographics(
  body: AnalyticsRequest,
): Promise<DemographicsResponse> {
  const { data } = await apiClient.post<DemographicsResponse>(
    "analytics/demographics",
    body,
  );
  return data;
}

export async function getEntries(
  body: EntryExitRequest,
): Promise<EntryExitResponse> {
  const { data } = await apiClient.post<EntryExitResponse>(
    "analytics/entry-exit",
    body,
  );
  return data;
}

export async function startSimulation(): Promise<SimStartResponse> {
  const { data } = await apiClient.get<SimStartResponse>("sim/start");
  return data;
}

export async function stopSimulation(): Promise<SimStopResponse> {
  const { data } = await apiClient.get<SimStopResponse>("sim/stop");
  return data;
}
