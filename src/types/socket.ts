export interface AlertEvent {
  action: string;
  zone: string;
  site: string;
  severity: string;
}

export interface AlertItem extends AlertEvent {
  id: number;
}

export interface LiveOccupancyEvent {
  siteId?: string;
  zoneId?: string;
  avg: number;
}
