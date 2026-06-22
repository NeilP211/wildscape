/** Real NPS recreation-visit figures (latest available year), sourced from the
 *  Wikipedia "List of national parks" recreation-visitors column. Powers the
 *  crowd-tolerance signal in the Finder and the visitation charts in Insights.
 *  Parks not present here simply have no crowd data (handled gracefully). */

export interface VisitRecord {
  parkCode: string;
  name: string;
  recreationVisits: number;
  year: number;
}

export const VISITATION: VisitRecord[] = [
  { parkCode: "acad", name: "Acadia National Park", recreationVisits: 4079318, year: 2025 },
  { parkCode: "npsa", name: "National Park of American Samoa", recreationVisits: 43258, year: 2025 },
  { parkCode: "arch", name: "Arches National Park", recreationVisits: 1511740, year: 2025 },
  { parkCode: "badl", name: "Badlands National Park", recreationVisits: 1139361, year: 2025 },
  { parkCode: "bibe", name: "Big Bend National Park", recreationVisits: 568104, year: 2025 },
  { parkCode: "bisc", name: "Biscayne National Park", recreationVisits: 486567, year: 2025 },
  { parkCode: "blca", name: "Black Canyon of the Gunnison National Park", recreationVisits: 250086, year: 2025 },
  { parkCode: "brca", name: "Bryce Canyon National Park", recreationVisits: 1967367, year: 2025 },
  { parkCode: "cany", name: "Canyonlands National Park", recreationVisits: 796057, year: 2025 },
  { parkCode: "care", name: "Capitol Reef National Park", recreationVisits: 1388476, year: 2025 },
  { parkCode: "cave", name: "Carlsbad Caverns National Park", recreationVisits: 410778, year: 2025 },
  { parkCode: "chis", name: "Channel Islands National Park", recreationVisits: 227186, year: 2025 },
  { parkCode: "cong", name: "Congaree National Park", recreationVisits: 287833, year: 2025 },
  { parkCode: "crla", name: "Crater Lake National Park", recreationVisits: 632242, year: 2025 },
  { parkCode: "cuva", name: "Cuyahoga Valley National Park", recreationVisits: 3025325, year: 2025 },
  { parkCode: "deva", name: "Death Valley National Park", recreationVisits: 1320134, year: 2025 },
  { parkCode: "dena", name: "Denali National Park and Preserve", recreationVisits: 543300, year: 2025 },
  { parkCode: "drto", name: "Dry Tortugas National Park", recreationVisits: 89355, year: 2025 },
  { parkCode: "ever", name: "Everglades National Park", recreationVisits: 778198, year: 2025 },
  { parkCode: "gaar", name: "Gates of the Arctic National Park and Preserve", recreationVisits: 14923, year: 2025 },
  { parkCode: "jeff", name: "Gateway Arch National Park", recreationVisits: 2209028, year: 2025 },
  { parkCode: "glac", name: "Glacier National Park", recreationVisits: 3136557, year: 2025 },
  { parkCode: "glba", name: "Glacier Bay National Park and Preserve", recreationVisits: 740044, year: 2025 },
  { parkCode: "grca", name: "Grand Canyon National Park", recreationVisits: 4430653, year: 2025 },
  { parkCode: "grte", name: "Grand Teton National Park", recreationVisits: 3800648, year: 2025 },
  { parkCode: "grba", name: "Great Basin National Park", recreationVisits: 161210, year: 2025 },
  { parkCode: "grsa", name: "Great Sand Dunes National Park and Preserve", recreationVisits: 432498, year: 2025 },
  { parkCode: "grsm", name: "Great Smoky Mountains National Park", recreationVisits: 11527939, year: 2025 },
  { parkCode: "gumo", name: "Guadalupe Mountains National Park", recreationVisits: 206423, year: 2025 },
  { parkCode: "hale", name: "Haleakala National Park", recreationVisits: 853711, year: 2025 },
  { parkCode: "havo", name: "Hawaii Volcanoes National Park", recreationVisits: 1877854, year: 2025 },
  { parkCode: "hosp", name: "Hot Springs National Park", recreationVisits: 2494611, year: 2025 },
  { parkCode: "indu", name: "Indiana Dunes National Park", recreationVisits: 2629497, year: 2025 },
  { parkCode: "isro", name: "Isle Royale National Park", recreationVisits: 29091, year: 2025 },
  { parkCode: "jotr", name: "Joshua Tree National Park", recreationVisits: 2932644, year: 2025 },
  { parkCode: "katm", name: "Katmai National Park and Preserve", recreationVisits: 34479, year: 2025 },
  { parkCode: "kefj", name: "Kenai Fjords National Park", recreationVisits: 425369, year: 2025 },
  { parkCode: "kova", name: "Kobuk Valley National Park", recreationVisits: 7786, year: 2025 },
  { parkCode: "lacl", name: "Lake Clark National Park and Preserve", recreationVisits: 19778, year: 2025 },
  { parkCode: "lavo", name: "Lassen Volcanic National Park", recreationVisits: 504777, year: 2025 },
  { parkCode: "maca", name: "Mammoth Cave National Park", recreationVisits: 660734, year: 2025 },
  { parkCode: "meve", name: "Mesa Verde National Park", recreationVisits: 463130, year: 2025 },
  { parkCode: "mora", name: "Mount Rainier National Park", recreationVisits: 1635342, year: 2025 },
  { parkCode: "neri", name: "New River Gorge National Park and Preserve", recreationVisits: 1958440, year: 2025 },
  { parkCode: "noca", name: "North Cascades National Park", recreationVisits: 46925, year: 2025 },
  { parkCode: "olym", name: "Olympic National Park", recreationVisits: 3584187, year: 2025 },
  { parkCode: "pefo", name: "Petrified Forest National Park", recreationVisits: 315951, year: 2025 },
  { parkCode: "pinn", name: "Pinnacles National Park", recreationVisits: 343208, year: 2025 },
  { parkCode: "redw", name: "Redwood National and State Parks", recreationVisits: 1202480, year: 2025 },
  { parkCode: "romo", name: "Rocky Mountain National Park", recreationVisits: 4171431, year: 2025 },
  { parkCode: "sagu", name: "Saguaro National Park", recreationVisits: 847749, year: 2025 },
  { parkCode: "seki", name: "Sequoia & Kings Canyon National Parks", recreationVisits: 2158128, year: 2025 },
  { parkCode: "shen", name: "Shenandoah National Park", recreationVisits: 1682152, year: 2025 },
  { parkCode: "thro", name: "Theodore Roosevelt National Park", recreationVisits: 729893, year: 2025 },
  { parkCode: "viis", name: "Virgin Islands National Park", recreationVisits: 471074, year: 2025 },
  { parkCode: "voya", name: "Voyageurs National Park", recreationVisits: 206326, year: 2025 },
  { parkCode: "whsa", name: "White Sands National Park", recreationVisits: 659742, year: 2025 },
  { parkCode: "wica", name: "Wind Cave National Park", recreationVisits: 606258, year: 2025 },
  { parkCode: "wrst", name: "Wrangell-St. Elias National Park and Preserve", recreationVisits: 108840, year: 2025 },
  { parkCode: "yell", name: "Yellowstone National Park", recreationVisits: 4762988, year: 2025 },
  { parkCode: "yose", name: "Yosemite National Park", recreationVisits: 4278413, year: 2025 },
  { parkCode: "zion", name: "Zion National Park", recreationVisits: 4946592, year: 2025 },
  { parkCode: "goga", name: "Golden Gate National Recreation Area", recreationVisits: 14953882, year: 2023 },
  { parkCode: "gate", name: "Gateway National Recreation Area", recreationVisits: 8728291, year: 2022 },
  { parkCode: "lake", name: "Lake Mead National Recreation Area", recreationVisits: 6412854, year: 2024 },
  { parkCode: "caco", name: "Cape Cod National Seashore", recreationVisits: 3968672, year: 2022 },
  { parkCode: "dewa", name: "Delaware Water Gap National Recreation Area", recreationVisits: 4207541, year: 2023 },
];

const MAP = new Map(VISITATION.map((v) => [v.parkCode, v]));

export function getVisitation(parkCode: string): VisitRecord | undefined {
  return MAP.get(parkCode);
}

export type CrowdLevel = "low" | "moderate" | "high" | "very high";

export function crowdLevel(parkCode: string): { level: CrowdLevel | null; visits?: number } {
  const v = MAP.get(parkCode);
  if (!v) return { level: null };
  const r = v.recreationVisits;
  if (r > 4_500_000) return { level: "very high", visits: r };
  if (r > 2_000_000) return { level: "high", visits: r };
  if (r > 700_000) return { level: "moderate", visits: r };
  return { level: "low", visits: r };
}
