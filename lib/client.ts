import type { Cached } from "@/lib/cache";
import type { aqiCategory } from "@/lib/aqi";
import type {
  WeatherBundle,
  AirQuality,
  SunMoon,
  AlertItem,
  FireItem,
  QuakeItem,
  ConditionsSummary,
} from "@/types/conditions";
import type { BiodiversityBundle } from "@/lib/sources/gbif";
import type { Observation } from "@/lib/sources/inaturalist";
import type { BirdSighting } from "@/lib/sources/ebird";
import type { TrailsBundle } from "@/lib/sources/overpass";
import type { WikiSummary, WikiGalleryImage } from "@/lib/sources/wikipedia";
import type {
  NpsThingToDo,
  NpsCampground,
  NpsVisitorCenter,
  NpsWebcam,
} from "@/lib/sources/nps";
import type { RecCampground } from "@/lib/sources/ridb";

/** Generic JSON fetcher for TanStack Query on the client. */
export async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

type AqiData = AirQuality & { category: ReturnType<typeof aqiCategory> };

export interface ConditionsResponse {
  parkCode: string;
  location: { lat: number; lng: number } | null;
  note?: string;
  summary?: ConditionsSummary;
  weather?: Cached<WeatherBundle>;
  air?: Cached<AqiData>;
  sun?: Cached<SunMoon>;
  alerts?: { data: AlertItem[]; status: string; stale: boolean };
  fires?: Cached<FireItem[]>;
  quakes?: Cached<QuakeItem[]>;
}

export interface WildlifeResponse {
  parkCode: string;
  location: { lat: number; lng: number } | null;
  gbif?: Cached<BiodiversityBundle>;
  inat?: Cached<Observation[]>;
  ebird?: Cached<BirdSighting[]>;
}

export interface TrailsResponse {
  parkCode: string;
  location: { lat: number; lng: number } | null;
  trails?: Cached<TrailsBundle>;
}

export interface WikiResponse {
  parkCode: string;
  summary: Cached<WikiSummary | null>;
  gallery: Cached<WikiGalleryImage[]>;
}

export interface ThingsResponse {
  parkCode: string;
  thingsToDo: Cached<NpsThingToDo[]>;
  npsCampgrounds: Cached<NpsCampground[]>;
  visitorCenters: Cached<NpsVisitorCenter[]>;
  webcams: Cached<NpsWebcam[]>;
  recCampgrounds: Cached<RecCampground[]> | null;
}
