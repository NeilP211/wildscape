import type { Park } from "@/types/park";
import { haversineDriveEstimate, type LatLng } from "@/lib/geo";
import { bestTime, MONTHS } from "@/lib/season";
import { crowdLevel, type CrowdLevel } from "@/lib/visitation";

export type CrowdTolerance = "quiet" | "balanced" | "iconic";

export interface FinderCriteria {
  origin: LatLng | null;
  maxDriveHours: number; // 0 = any
  activities: string[];
  month: number; // 0-11
  regions: string[];
  crowdTolerance: CrowdTolerance;
  feeFree: boolean;
}

export interface ScoreBreakdown {
  distance: number | null;
  activities: number;
  season: number;
  region: number;
  crowd: number;
}

export interface RankedPark {
  park: Park;
  score: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  driveHours?: number;
  driveEstimated?: boolean;
}

const CROWD_VALUE: Record<CrowdLevel, number> = { low: 1, moderate: 2, high: 3, "very high": 4 };

function crowdScore(level: CrowdLevel | null, tol: CrowdTolerance): number {
  if (!level) return 60;
  const v = CROWD_VALUE[level];
  if (tol === "quiet") return [100, 100, 75, 40, 15][v];
  if (tol === "iconic") return [60, 60, 80, 95, 100][v];
  return [80, 80, 90, 72, 55][v];
}

export function scoreParks(
  parks: Park[],
  criteria: FinderCriteria,
  driveMinutes?: Record<string, number>,
): RankedPark[] {
  const hasOrigin = !!criteria.origin;
  const wantActs = criteria.activities.length > 0;
  const wantRegions = criteria.regions.length > 0;
  const regionSet = new Set(criteria.regions);
  const actSet = new Set(criteria.activities);

  const ranked: RankedPark[] = [];

  for (const park of parks) {
    if (criteria.feeFree && !park.isFeeFree) continue;

    let driveHours: number | undefined;
    let driveEstimated = true;
    let distance: number | null = null;
    if (hasOrigin && park.lat != null && park.lng != null) {
      const known = driveMinutes?.[park.parkCode];
      if (known != null) {
        driveHours = known / 60;
        driveEstimated = false;
      } else {
        driveHours = haversineDriveEstimate(criteria.origin!, { lat: park.lat, lng: park.lng }).durationMin / 60;
      }
      if (criteria.maxDriveHours > 0 && driveHours > criteria.maxDriveHours) continue;
      distance = Math.max(0, Math.min(100, 100 - driveHours * 9));
    } else if (hasOrigin && criteria.maxDriveHours > 0) {
      continue; // origin + drive limit but park has no coords
    }

    const matched = wantActs ? park.activities.filter((a) => actSet.has(a)).length : 0;
    const activities = wantActs ? Math.round((matched / criteria.activities.length) * 100) : 60;

    const season = bestTime(park).months[criteria.month]?.score ?? 60;
    const region = wantRegions ? (regionSet.has(park.region) ? 100 : 30) : 60;
    const crowd = crowdScore(crowdLevel(park.parkCode).level, criteria.crowdTolerance);

    // Weights, renormalized when origin is absent.
    const w = { distance: 0.3, activities: 0.25, season: 0.2, region: 0.1, crowd: 0.15 };
    let total: number;
    if (distance != null) {
      total = distance * w.distance + activities * w.activities + season * w.season + region * w.region + crowd * w.crowd;
    } else {
      const denom = w.activities + w.season + w.region + w.crowd;
      total = (activities * w.activities + season * w.season + region * w.region + crowd * w.crowd) / denom;
    }

    const reasons: string[] = [];
    if (driveHours != null) reasons.push(`${driveEstimated ? "~" : ""}${driveHours.toFixed(1)}h drive away`);
    if (wantActs && matched > 0) reasons.push(`Matches ${matched} of ${criteria.activities.length} activities`);
    if (season >= 80) reasons.push(`Great in ${MONTHS[criteria.month]}`);
    else if (season < 45) reasons.push(`Off-season in ${MONTHS[criteria.month]}`);
    const cl = crowdLevel(park.parkCode);
    if (cl.level === "low" && criteria.crowdTolerance === "quiet") reasons.push("Uncrowded");
    if (cl.level === "very high" && criteria.crowdTolerance === "iconic") reasons.push("Iconic and busy");
    if (wantRegions && regionSet.has(park.region)) reasons.push(park.region);

    ranked.push({
      park,
      score: Math.round(total),
      breakdown: { distance, activities, season, region, crowd },
      reasons: reasons.slice(0, 3),
      driveHours,
      driveEstimated,
    });
  }

  ranked.sort((a, b) => b.score - a.score || a.park.fullName.localeCompare(b.park.fullName));
  return ranked;
}
