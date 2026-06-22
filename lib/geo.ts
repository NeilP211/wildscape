/** Geospatial helpers. All distances in kilometers unless noted. */

const R_KM = 6371;

export interface LatLng {
  lat: number;
  lng: number;
}

export interface BBox {
  west: number;
  south: number;
  east: number;
  north: number;
}

const toRad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in kilometers. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Sum great-circle length of a polyline of {lat,lng} points, in km. */
export function polylineKm(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineKm(points[i - 1], points[i]);
  }
  return total;
}

/** Axis-aligned bounding box of a given radius (km) around a point. */
export function bboxAround(center: LatLng, radiusKm: number): BBox {
  const latDelta = radiusKm / 111.32;
  const lonDelta =
    radiusKm / (111.32 * Math.cos(toRad(center.lat)) || 1e-6);
  return {
    west: center.lng - lonDelta,
    south: center.lat - latDelta,
    east: center.lng + lonDelta,
    north: center.lat + latDelta,
  };
}

/**
 * WKT POLYGON for GBIF (lon lat order, counterclockwise winding, ring closed).
 */
export function bboxToWkt(b: BBox): string {
  const pts = [
    [b.west, b.south],
    [b.east, b.south],
    [b.east, b.north],
    [b.west, b.north],
    [b.west, b.south],
  ];
  return `POLYGON((${pts.map(([lon, lat]) => `${lon} ${lat}`).join(",")}))`;
}

/** Estimate driving distance/time when a real router is unavailable. */
export function haversineDriveEstimate(
  a: LatLng,
  b: LatLng,
  detourFactor = 1.3,
  avgSpeedKmh = 75,
): { distanceKm: number; durationMin: number; estimated: true } {
  const straight = haversineKm(a, b);
  const distanceKm = straight * detourFactor;
  const durationMin = (distanceKm / avgSpeedKmh) * 60;
  return { distanceKm, durationMin, estimated: true };
}

export function kmToMiles(km: number): number {
  return km * 0.621371;
}

export function formatDistanceKm(km: number, imperial = true): string {
  if (imperial) {
    const mi = kmToMiles(km);
    return mi < 10 ? `${mi.toFixed(1)} mi` : `${Math.round(mi)} mi`;
  }
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

export function formatDuration(minutes: number): string {
  const mins = Math.round(minutes);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/** Parse the NPS latLong string "lat:37.84, long:-119.5" defensively. */
export function parseNpsLatLong(latLong?: string): LatLng | null {
  if (!latLong) return null;
  const lat = /lat:\s*(-?\d+(\.\d+)?)/i.exec(latLong);
  const lng = /long:\s*(-?\d+(\.\d+)?)/i.exec(latLong);
  if (!lat || !lng) return null;
  return { lat: parseFloat(lat[1]), lng: parseFloat(lng[1]) };
}
