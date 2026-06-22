import { haversineKm, type LatLng } from "@/lib/geo";

/** Major US airports (IATA, coordinates) for nearest-airport lookup. Static
 *  geographic facts; covers regions around the park system. */
export interface Airport {
  code: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
}

export const AIRPORTS: Airport[] = [
  { code: "ABQ", name: "Albuquerque Intl", city: "Albuquerque, NM", lat: 35.0402, lng: -106.6092 },
  { code: "ANC", name: "Ted Stevens Anchorage", city: "Anchorage, AK", lat: 61.1743, lng: -149.9962 },
  { code: "ATL", name: "Hartsfield-Jackson", city: "Atlanta, GA", lat: 33.6407, lng: -84.4277 },
  { code: "AUS", name: "Austin-Bergstrom", city: "Austin, TX", lat: 30.1945, lng: -97.6699 },
  { code: "BIL", name: "Billings Logan", city: "Billings, MT", lat: 45.8077, lng: -108.5429 },
  { code: "BOI", name: "Boise Air Terminal", city: "Boise, ID", lat: 43.5644, lng: -116.2228 },
  { code: "BOS", name: "Boston Logan", city: "Boston, MA", lat: 42.3656, lng: -71.0096 },
  { code: "BWI", name: "Baltimore/Washington", city: "Baltimore, MD", lat: 39.1754, lng: -76.6684 },
  { code: "BZN", name: "Bozeman Yellowstone", city: "Bozeman, MT", lat: 45.7775, lng: -111.1531 },
  { code: "CLT", name: "Charlotte Douglas", city: "Charlotte, NC", lat: 35.214, lng: -80.9431 },
  { code: "COS", name: "Colorado Springs", city: "Colorado Springs, CO", lat: 38.8058, lng: -104.7008 },
  { code: "DEN", name: "Denver Intl", city: "Denver, CO", lat: 39.8561, lng: -104.6737 },
  { code: "DFW", name: "Dallas/Fort Worth", city: "Dallas, TX", lat: 32.8998, lng: -97.0403 },
  { code: "FAI", name: "Fairbanks Intl", city: "Fairbanks, AK", lat: 64.8151, lng: -147.8563 },
  { code: "FLG", name: "Flagstaff Pulliam", city: "Flagstaff, AZ", lat: 35.1385, lng: -111.6713 },
  { code: "GPT", name: "Gulfport-Biloxi", city: "Gulfport, MS", lat: 30.4073, lng: -89.07 },
  { code: "GJT", name: "Grand Junction", city: "Grand Junction, CO", lat: 39.1224, lng: -108.5267 },
  { code: "HNL", name: "Honolulu Intl", city: "Honolulu, HI", lat: 21.3187, lng: -157.9224 },
  { code: "IAD", name: "Washington Dulles", city: "Washington, DC", lat: 38.9531, lng: -77.4565 },
  { code: "JAC", name: "Jackson Hole", city: "Jackson, WY", lat: 43.6073, lng: -110.7377 },
  { code: "JFK", name: "New York JFK", city: "New York, NY", lat: 40.6413, lng: -73.7781 },
  { code: "KOA", name: "Kona Intl", city: "Kailua-Kona, HI", lat: 19.7388, lng: -156.0456 },
  { code: "LAS", name: "Harry Reid (Las Vegas)", city: "Las Vegas, NV", lat: 36.084, lng: -115.1537 },
  { code: "LAX", name: "Los Angeles Intl", city: "Los Angeles, CA", lat: 33.9416, lng: -118.4085 },
  { code: "MCO", name: "Orlando Intl", city: "Orlando, FL", lat: 28.4312, lng: -81.3081 },
  { code: "MIA", name: "Miami Intl", city: "Miami, FL", lat: 25.7959, lng: -80.287 },
  { code: "MSP", name: "Minneapolis-St. Paul", city: "Minneapolis, MN", lat: 44.8848, lng: -93.2223 },
  { code: "MSY", name: "New Orleans", city: "New Orleans, LA", lat: 29.9934, lng: -90.258 },
  { code: "OGG", name: "Kahului (Maui)", city: "Kahului, HI", lat: 20.8986, lng: -156.4305 },
  { code: "ORD", name: "Chicago O'Hare", city: "Chicago, IL", lat: 41.9742, lng: -87.9073 },
  { code: "PDX", name: "Portland Intl", city: "Portland, OR", lat: 45.5898, lng: -122.5951 },
  { code: "PHX", name: "Phoenix Sky Harbor", city: "Phoenix, AZ", lat: 33.4342, lng: -112.0116 },
  { code: "RAP", name: "Rapid City Regional", city: "Rapid City, SD", lat: 44.0453, lng: -103.0574 },
  { code: "RDU", name: "Raleigh-Durham", city: "Raleigh, NC", lat: 35.8801, lng: -78.7879 },
  { code: "RNO", name: "Reno-Tahoe", city: "Reno, NV", lat: 39.4991, lng: -119.7681 },
  { code: "SAN", name: "San Diego Intl", city: "San Diego, CA", lat: 32.7338, lng: -117.1933 },
  { code: "SEA", name: "Seattle-Tacoma", city: "Seattle, WA", lat: 47.4502, lng: -122.3088 },
  { code: "SFO", name: "San Francisco Intl", city: "San Francisco, CA", lat: 37.6213, lng: -122.379 },
  { code: "SGU", name: "St. George Regional", city: "St. George, UT", lat: 37.0364, lng: -113.5103 },
  { code: "SLC", name: "Salt Lake City", city: "Salt Lake City, UT", lat: 40.7899, lng: -111.9791 },
  { code: "TPA", name: "Tampa Intl", city: "Tampa, FL", lat: 27.9755, lng: -82.5332 },
  { code: "TUS", name: "Tucson Intl", city: "Tucson, AZ", lat: 32.1161, lng: -110.941 },
];

export function nearestAirports(loc: LatLng, count = 3) {
  return AIRPORTS.map((a) => ({ ...a, distanceKm: haversineKm(loc, { lat: a.lat, lng: a.lng }) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, count);
}
