import { NextRequest } from "next/server";
import { getPark } from "@/lib/catalog";
import { jsonCached, notFound } from "@/lib/http";
import { getWeather, getAirQuality } from "@/lib/sources/open-meteo";
import { getSunMoon } from "@/lib/sources/sun";
import { getNwsAlerts } from "@/lib/sources/nws";
import { getNpsAlerts } from "@/lib/sources/nps";
import { getFires } from "@/lib/sources/firms";
import { getQuakes } from "@/lib/sources/usgs";
import { synthesizeConditions } from "@/lib/conditions";
import type { AlertItem } from "@/types/conditions";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ parkCode: string }> },
) {
  const { parkCode } = await ctx.params;
  const park = getPark(parkCode);
  if (!park) return notFound("Unknown park");
  if (park.lat == null || park.lng == null) {
    return jsonCached({
      parkCode,
      location: null,
      note: "This unit has no mapped coordinates, so live conditions are unavailable.",
    });
  }

  const { lat, lng } = park;
  const [weather, air, sun, npsAlerts, nwsAlerts, fires, quakes] = await Promise.all([
    getWeather(lat, lng),
    getAirQuality(lat, lng),
    getSunMoon(lat, lng),
    getNpsAlerts(parkCode),
    getNwsAlerts(lat, lng),
    getFires(lat, lng),
    getQuakes(lat, lng),
  ]);

  const mergedAlertsData: AlertItem[] = [...npsAlerts.data, ...nwsAlerts.data];
  const alerts = {
    data: mergedAlertsData,
    status:
      npsAlerts.status === "live" || nwsAlerts.status === "live"
        ? ("live" as const)
        : nwsAlerts.status,
    fetchedAt: nwsAlerts.fetchedAt,
    ageMs: nwsAlerts.ageMs,
    stale: npsAlerts.stale || nwsAlerts.stale,
  };

  const summary = synthesizeConditions({
    weather: weather.data,
    air: air.data,
    alerts: mergedAlertsData,
    fires: fires.data,
  });

  return jsonCached(
    { parkCode, location: { lat, lng }, summary, weather, air, sun, alerts, fires, quakes },
    300,
  );
}
