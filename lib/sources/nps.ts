import { resilientFetch } from "@/lib/fetcher";
import { cached, disabled, type Cached } from "@/lib/cache";
import { env, hasKey, DISABLED_NOTES } from "@/lib/env";
import type { AlertItem } from "@/types/conditions";

/** Live NPS endpoints require a real key at runtime (DEMO_KEY is far too rate
 *  limited). Without one, each feature returns a friendly disabled state; the
 *  bundled catalog still covers base park info, and keyless sources (NWS, OSM)
 *  fill the same UI sections. */

async function npsGet<T>(endpoint: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams({ ...params, api_key: env.NPS_API_KEY }).toString();
  return resilientFetch<T>(`https://developer.nps.gov/api/v1/${endpoint}?${qs}`, {
    timeoutMs: 9000,
  });
}

interface NpsEnvelope<T> {
  data: T[];
}

export async function getNpsAlerts(parkCode: string): Promise<Cached<AlertItem[]>> {
  if (!hasKey("NPS_API_KEY")) return disabled<AlertItem[]>([], DISABLED_NOTES.NPS_API_KEY);
  return cached<AlertItem[]>({
    key: `nps:alerts:${parkCode}`,
    ttlMs: 10 * 60_000,
    attribution: "Alerts from the National Park Service",
    fallback: [],
    fetcher: async () => {
      const r = await npsGet<NpsEnvelope<{ id: string; title: string; description: string; category: string; url: string }>>(
        "alerts",
        { parkCode, limit: "50" },
      );
      return (r.data || []).map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category || "Information",
        description: a.description || "",
        source: "NPS" as const,
        url: a.url || undefined,
      }));
    },
  });
}

export interface NpsThingToDo {
  id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string | null;
  activities: string[];
  duration: string;
}

export async function getThingsToDo(parkCode: string): Promise<Cached<NpsThingToDo[]>> {
  if (!hasKey("NPS_API_KEY")) return disabled<NpsThingToDo[]>([], DISABLED_NOTES.NPS_API_KEY);
  return cached<NpsThingToDo[]>({
    key: `nps:ttd:${parkCode}`,
    ttlMs: 24 * 3600_000,
    attribution: "Things to do from the National Park Service",
    fallback: [],
    fetcher: async () => {
      const r = await npsGet<NpsEnvelope<{
        id: string;
        title: string;
        shortDescription: string;
        url: string;
        images: { url: string }[];
        activities: { name: string }[];
        duration: string;
      }>>("thingstodo", { parkCode, limit: "30" });
      return (r.data || []).map((t) => ({
        id: t.id,
        title: t.title,
        description: t.shortDescription || "",
        url: t.url,
        imageUrl: t.images?.[0]?.url ?? null,
        activities: (t.activities || []).map((a) => a.name),
        duration: t.duration || "",
      }));
    },
  });
}

export interface NpsCampground {
  id: string;
  name: string;
  description: string;
  reservationUrl: string | null;
  reservable: number;
  firstCome: number;
}

export async function getNpsCampgrounds(parkCode: string): Promise<Cached<NpsCampground[]>> {
  if (!hasKey("NPS_API_KEY")) return disabled<NpsCampground[]>([], DISABLED_NOTES.NPS_API_KEY);
  return cached<NpsCampground[]>({
    key: `nps:camp:${parkCode}`,
    ttlMs: 24 * 3600_000,
    attribution: "Campgrounds from the National Park Service",
    fallback: [],
    fetcher: async () => {
      const r = await npsGet<NpsEnvelope<{
        id: string;
        name: string;
        description: string;
        reservationUrl: string;
        numberOfSitesReservable: string;
        numberOfSitesFirstComeFirstServe: string;
      }>>("campgrounds", { parkCode, limit: "30" });
      return (r.data || []).map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description || "",
        reservationUrl: c.reservationUrl || null,
        reservable: parseInt(c.numberOfSitesReservable, 10) || 0,
        firstCome: parseInt(c.numberOfSitesFirstComeFirstServe, 10) || 0,
      }));
    },
  });
}

export interface NpsVisitorCenter {
  id: string;
  name: string;
  description: string;
  directionsUrl: string | null;
  lat: number | null;
  lng: number | null;
}

export async function getVisitorCenters(parkCode: string): Promise<Cached<NpsVisitorCenter[]>> {
  if (!hasKey("NPS_API_KEY")) return disabled<NpsVisitorCenter[]>([], DISABLED_NOTES.NPS_API_KEY);
  return cached<NpsVisitorCenter[]>({
    key: `nps:vc:${parkCode}`,
    ttlMs: 24 * 3600_000,
    attribution: "Visitor centers from the National Park Service",
    fallback: [],
    fetcher: async () => {
      const r = await npsGet<NpsEnvelope<{
        id: string;
        name: string;
        description: string;
        directionsUrl: string;
        latitude: string;
        longitude: string;
      }>>("visitorcenters", { parkCode, limit: "20" });
      return (r.data || []).map((v) => ({
        id: v.id,
        name: v.name,
        description: v.description || "",
        directionsUrl: v.directionsUrl || null,
        lat: v.latitude ? parseFloat(v.latitude) : null,
        lng: v.longitude ? parseFloat(v.longitude) : null,
      }));
    },
  });
}

export interface NpsWebcam {
  id: string;
  title: string;
  url: string;
  imageUrl: string | null;
  isStreaming: boolean;
  status: string;
}

export async function getWebcams(parkCode: string): Promise<Cached<NpsWebcam[]>> {
  if (!hasKey("NPS_API_KEY")) return disabled<NpsWebcam[]>([], DISABLED_NOTES.NPS_API_KEY);
  return cached<NpsWebcam[]>({
    key: `nps:webcam:${parkCode}`,
    ttlMs: 60 * 60_000,
    attribution: "Webcams from the National Park Service",
    fallback: [],
    fetcher: async () => {
      const r = await npsGet<NpsEnvelope<{
        id: string;
        title: string;
        url: string;
        images: { url: string }[];
        isStreaming: boolean;
        status: string;
      }>>("webcams", { parkCode, limit: "20" });
      return (r.data || [])
        .filter((w) => (w.status || "").toLowerCase() === "active")
        .map((w) => ({
          id: w.id,
          title: w.title,
          url: w.url,
          imageUrl: w.images?.[0]?.url ?? null,
          isStreaming: Boolean(w.isStreaming),
          status: w.status,
        }));
    },
  });
}
