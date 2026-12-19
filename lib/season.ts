import type { Park } from "@/types/park";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Region-based seasonal suitability curves (0..100). A pragmatic climate proxy
// used for "best time to visit" until per-park climate normals are wired in.
const REGION_CURVES: Record<string, number[]> = {
  Pacific: [70, 70, 78, 85, 90, 92, 95, 95, 92, 85, 75, 68],
  "Pacific Northwest": [40, 45, 55, 68, 80, 90, 96, 96, 88, 70, 50, 40],
  West: [60, 62, 75, 88, 92, 80, 70, 72, 85, 90, 72, 58],
  Alaska: [20, 22, 30, 45, 70, 90, 96, 92, 75, 45, 25, 18],
  Southwest: [62, 68, 85, 92, 88, 72, 65, 68, 82, 92, 80, 62],
  "Mountain West": [35, 38, 48, 62, 78, 92, 98, 96, 86, 68, 45, 35],
  "Great Plains": [38, 42, 58, 74, 86, 88, 82, 82, 86, 78, 56, 40],
  Midwest: [32, 36, 50, 68, 82, 90, 90, 88, 84, 72, 50, 36],
  Northeast: [30, 32, 46, 64, 80, 88, 90, 88, 86, 78, 52, 36],
  "Mid-Atlantic": [40, 44, 58, 74, 86, 88, 84, 84, 86, 82, 62, 46],
  Southeast: [60, 64, 76, 86, 88, 82, 78, 78, 80, 86, 76, 64],
  Territories: [88, 88, 90, 90, 88, 84, 82, 78, 76, 80, 86, 90],
  Other: [50, 52, 62, 74, 82, 84, 84, 84, 82, 76, 60, 50],
};

const LIST = new Intl.ListFormat("en");

export interface MonthSuitability {
  month: string;
  score: number;
  current: boolean;
}

export function bestTime(park: Park): {
  months: MonthSuitability[];
  recommendation: string;
  peakMonths: string[];
} {
  const curve = REGION_CURVES[park.region] ?? REGION_CURVES.Other;
  const now = new Date().getMonth();
  const months = curve.map((score, i) => ({ month: MONTHS[i], score, current: i === now }));

  // Find the best contiguous-ish window: top scoring months.
  const ranked = months
    .map((m, i) => ({ i, score: m.score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.i)
    .sort((a, b) => a - b);

  const peakMonths = ranked.map((i) => MONTHS[i]);

  // Group peak months into runs (Dec wraps to Jan) so the text never names a
  // window that includes off-peak months. Months in between that score at
  // least as well as the weakest peak month (ties) do not split a run.
  const floor = Math.min(...ranked.map((i) => curve[i]));
  const joins = (from: number, to: number) => {
    for (let m = (from + 1) % 12; m !== to; m = (m + 1) % 12) if (curve[m] < floor) return false;
    return true;
  };
  const runs: number[][] = [];
  for (const i of ranked) {
    const last = runs[runs.length - 1];
    if (last && joins(last[last.length - 1], i)) last.push(i);
    else runs.push([i]);
  }
  const lastRun = runs[runs.length - 1];
  if (runs.length > 1 && joins(lastRun[lastRun.length - 1], runs[0][0])) {
    runs[0] = [...runs.pop()!, ...runs[0]];
  }
  const spans = runs.map((r) =>
    r.length > 1 ? `${MONTHS[r[0]]} through ${MONTHS[r[r.length - 1]]}` : MONTHS[r[0]],
  );
  const recommendation = `Conditions are typically best around ${LIST.format(spans)}.`;

  return { months, recommendation, peakMonths };
}
