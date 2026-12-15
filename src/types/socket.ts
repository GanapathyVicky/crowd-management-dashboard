export interface AlertEvent {
  eventId?: string;
  action: string;
  zone: string;
  site: string;
  severity: string;
}

export interface AlertItem extends AlertEvent {
  id: string;
  receivedAt: number;
}

export interface LiveOccupancyEvent {
  siteId?: string;
  zoneId?: string;
  avg: number;
}
