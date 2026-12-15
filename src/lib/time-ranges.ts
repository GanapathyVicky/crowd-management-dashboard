import { DateTime } from "luxon";
import type { AnalyticsRequest } from "@/types/api";

export interface DashboardRanges {
  today: AnalyticsRequest;
  yesterday: AnalyticsRequest;
}

export function getDashboardRanges(
  siteId: string,
  timezone: string,
  now: DateTime = DateTime.now(),
): DashboardRanges {
  const localNow = now.setZone(timezone);

  if (!localNow.isValid) {
    throw new Error("Invalid site timezone");
  }

  const todayStart = localNow.startOf("day");
  const yesterdayStart = todayStart.minus({ days: 1 });
  const yesterdayEnd = yesterdayStart.set({
    hour: localNow.hour,
    minute: localNow.minute,
    second: localNow.second,
    millisecond: localNow.millisecond,
  });

  return {
    today: {
      siteId,
      fromUtc: todayStart.toMillis(),
      toUtc: localNow.toMillis(),
    },
    yesterday: {
      siteId,
      fromUtc: yesterdayStart.toMillis(),
      toUtc: yesterdayEnd.toMillis(),
    },
  };
}
