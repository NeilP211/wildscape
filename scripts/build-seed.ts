/**
 * Build a small but REAL seed catalog (data/catalog.json) so Wildscape runs
 * out of the box with zero API keys. Replaced by the full ~474-unit catalog
 * when `npm run ingest` runs with an NPS key (or the shared DEMO_KEY).
 *
 * Facts (codes, designations, states, coordinates) are accurate; descriptions
 * are concise factual summaries. No synthetic/placeholder parks.
 */
import fs from "node:fs";
import path from "node:path";
import {
  regionForStates,
  unitTypeForDesignation,
  type Catalog,
  type Park,
} from "../types/park";

// [parkCode, fullName, designation, statesCSV, lat, lng, description, activitiesCSV]
type Row = [string, string, string, string, number, number, string, string];

const NP = "National Park";
const ROWS: Row[] = [
  ["yose", "Yosemite National Park", NP, "CA", 37.8651, -119.5383, "Granite cliffs, giant sequoias, and thundering waterfalls in California's Sierra Nevada, including the iconic Half Dome and El Capitan.", "Hiking,Climbing,Camping,Wildlife Watching,Photography"],
  ["grca", "Grand Canyon National Park", NP, "AZ", 36.1069, -112.1129, "A mile-deep, 277-mile-long canyon carved by the Colorado River, exposing two billion years of Earth's geological history.", "Hiking,Rafting,Camping,Stargazing,Mule Rides"],
  ["yell", "Yellowstone National Park", NP, "WY,MT,ID", 44.428, -110.5885, "The world's first national park, famous for Old Faithful, vast geyser basins, and abundant wildlife including bison and wolves.", "Wildlife Watching,Hiking,Camping,Geysers,Fishing"],
  ["grsm", "Great Smoky Mountains National Park", NP, "TN,NC", 35.6118, -83.4895, "The most-visited U.S. national park, blanketed in mist-shrouded ridges, wildflowers, and Southern Appalachian forest.", "Hiking,Wildlife Watching,Auto Touring,Waterfalls,Camping"],
  ["zion", "Zion National Park", NP, "UT", 37.2982, -113.0263, "Towering sandstone cliffs of cream, pink, and red rise above the Virgin River, home to the famous Narrows and Angels Landing.", "Hiking,Canyoneering,Climbing,Camping,Shuttle Touring"],
  ["romo", "Rocky Mountain National Park", NP, "CO", 40.3428, -105.6836, "Alpine tundra, glacial lakes, and peaks above 14,000 feet along the Continental Divide, crossed by Trail Ridge Road.", "Hiking,Wildlife Watching,Camping,Scenic Drives,Snowshoeing"],
  ["acad", "Acadia National Park", NP, "ME", 44.3386, -68.2733, "Granite coastline, Cadillac Mountain, and carriage roads on Mount Desert Island, where you can watch the first U.S. sunrise.", "Hiking,Biking,Birdwatching,Camping,Tide Pooling"],
  ["grte", "Grand Teton National Park", NP, "WY", 43.7904, -110.6818, "Jagged peaks rise abruptly above the valley of Jackson Hole, with pristine lakes and the winding Snake River.", "Hiking,Climbing,Wildlife Watching,Boating,Camping"],
  ["olym", "Olympic National Park", NP, "WA", 47.8021, -123.6044, "A park of three ecosystems: glaciated peaks, old-growth temperate rainforest, and a wild Pacific coastline.", "Hiking,Backpacking,Tide Pooling,Camping,Wildlife Watching"],
  ["jotr", "Joshua Tree National Park", NP, "CA", 33.8734, -115.901, "Where the Mojave and Colorado deserts meet, dotted with twisted Joshua trees and monumental granite boulders.", "Rock Climbing,Hiking,Stargazing,Camping,Photography"],
  ["arch", "Arches National Park", NP, "UT", 38.7331, -109.5925, "Over 2,000 natural sandstone arches, including the world-famous Delicate Arch, in Utah's high desert.", "Hiking,Photography,Stargazing,Auto Touring,Canyoneering"],
  ["brca", "Bryce Canyon National Park", NP, "UT", 37.593, -112.1871, "Crimson-colored hoodoos, the largest concentration on Earth, fill a series of natural amphitheaters.", "Hiking,Horseback Riding,Stargazing,Snowshoeing,Camping"],
  ["glac", "Glacier National Park", NP, "MT", 48.7596, -113.787, "The 'Crown of the Continent' with glacier-carved peaks, alpine meadows, and the Going-to-the-Sun Road.", "Hiking,Wildlife Watching,Boating,Camping,Scenic Drives"],
  ["seki", "Sequoia & Kings Canyon National Parks", NP, "CA", 36.4864, -118.5658, "Home to the largest trees on Earth by volume, including General Sherman, plus deep canyons and the High Sierra.", "Hiking,Camping,Caving,Backpacking,Stargazing"],
  ["dena", "Denali National Park & Preserve", NP, "AK", 63.1148, -151.1926, "Six million acres of wild Alaska around Denali, North America's tallest peak, with grizzlies, caribou, and wolves.", "Wildlife Watching,Hiking,Bus Tours,Backpacking,Mountaineering"],
  ["ever", "Everglades National Park", NP, "FL", 25.2866, -80.8987, "A vast subtropical wilderness of sawgrass marsh and mangrove, protecting alligators, manatees, and rare birds.", "Wildlife Watching,Kayaking,Birdwatching,Airboat Tours,Camping"],
  ["mora", "Mount Rainier National Park", NP, "WA", 46.8523, -121.7603, "An active glaciated volcano towering over wildflower meadows, ancient forest, and the Paradise area.", "Hiking,Wildflower Viewing,Climbing,Camping,Snowshoeing"],
  ["hale", "Haleakala National Park", NP, "HI", 20.7204, -156.1552, "A massive dormant volcano on Maui, famed for summit sunrises, a lunar-like crater, and the lush Kipahulu coast.", "Sunrise Viewing,Hiking,Stargazing,Camping,Birdwatching"],
  ["crla", "Crater Lake National Park", NP, "OR", 42.8684, -122.1685, "The deepest lake in the United States, an impossibly blue caldera formed by the collapse of Mount Mazama.", "Scenic Drives,Hiking,Boat Tours,Snowshoeing,Photography"],
  ["shen", "Shenandoah National Park", NP, "VA", 38.2928, -78.6796, "Cascading waterfalls, quiet hollows, and the 105-mile Skyline Drive along the Blue Ridge Mountains.", "Hiking,Scenic Drives,Wildlife Watching,Camping,Waterfalls"],
  ["care", "Capitol Reef National Park", NP, "UT", 38.3669, -111.2615, "A 100-mile wrinkle in the Earth's crust, the Waterpocket Fold, with cliffs, canyons, and historic orchards.", "Hiking,Fruit Picking,Scenic Drives,Canyoneering,Stargazing"],
  ["cany", "Canyonlands National Park", NP, "UT", 38.3269, -109.8783, "A wild landscape of mesas, buttes, and canyons carved by the Colorado and Green rivers into distinct districts.", "Hiking,Four-Wheeling,Rafting,Stargazing,Camping"],
  ["badl", "Badlands National Park", NP, "SD", 43.8554, -102.3397, "Dramatically eroded buttes and pinnacles meet the largest mixed-grass prairie, home to bison and bighorn sheep.", "Hiking,Wildlife Watching,Fossil Viewing,Stargazing,Scenic Drives"],
  ["pinn", "Pinnacles National Park", NP, "CA", 36.4906, -121.1825, "Spires and talus caves left by an ancient volcano, now a refuge for the endangered California condor.", "Hiking,Rock Climbing,Caving,Birdwatching,Camping"],
  ["cuva", "Cuyahoga Valley National Park", NP, "OH", 41.2808, -81.5678, "A green refuge between Cleveland and Akron with waterfalls, the Ohio & Erie Canal Towpath, and a scenic railroad.", "Hiking,Biking,Birdwatching,Scenic Railroad,Waterfalls"],
  ["stli", "Statue of Liberty National Monument", "National Monument", "NY,NJ", 40.6892, -74.0445, "Lady Liberty, a gift from France in 1886, and the Ellis Island immigration station in New York Harbor.", "Sightseeing,Museum,Ferry Tours,History"],
  ["gate", "Golden Gate National Recreation Area", "National Recreation Area", "CA", 37.827, -122.5212, "One of the world's largest urban parks, spanning beaches, headlands, Alcatraz, and coastal redwoods near San Francisco.", "Hiking,Biking,Beaches,History,Wildlife Watching"],
  ["inde", "Independence National Historical Park", "National Historical Park", "PA", 39.9489, -75.15, "The birthplace of American democracy, home to Independence Hall and the Liberty Bell in Philadelphia.", "History,Museum,Guided Tours,Sightseeing"],
  ["gett", "Gettysburg National Military Park", "National Military Park", "PA", 39.8109, -77.2278, "The site of the Civil War's bloodiest battle and Lincoln's Gettysburg Address, preserved across rolling fields.", "History,Auto Touring,Walking Tours,Museum"],
  ["caha", "Cape Hatteras National Seashore", "National Seashore", "NC", 35.454, -75.5288, "Seventy miles of barrier-island beaches, the tallest U.S. lighthouse, and rich Outer Banks maritime history.", "Beaches,Fishing,Birdwatching,Lighthouse,Surfing"],
  ["blri", "Blue Ridge Parkway", "Parkway", "NC,VA", 36.0, -81.0, "America's longest linear park, a 469-mile scenic drive winding through the southern Appalachian highlands.", "Scenic Drives,Hiking,Wildflower Viewing,Photography,Camping"],
  ["maca", "Mammoth Cave National Park", NP, "KY", 37.1862, -86.1006, "The longest known cave system in the world, with more than 400 mapped miles beneath Kentucky's hills.", "Cave Tours,Hiking,Camping,Kayaking,Birdwatching"],
];

const parks: Park[] = ROWS.map(([parkCode, fullName, designation, statesCsv, lat, lng, description, activitiesCsv]) => {
  const states = statesCsv.split(",").map((s) => s.trim().toUpperCase());
  return {
    parkCode,
    fullName,
    name: fullName.replace(/ National.*$/, ""),
    designation,
    unitType: unitTypeForDesignation(designation, fullName),
    states,
    region: regionForStates(states),
    lat,
    lng,
    description,
    url: `https://www.nps.gov/${parkCode}/`,
    images: [],
    activities: activitiesCsv.split(",").map((a) => a.trim()),
    topics: [],
    entranceFees: [],
    isFeeFree: false,
    weatherInfo: undefined,
    directionsInfo: undefined,
    directionsUrl: undefined,
  };
});

parks.sort((a, b) => {
  const ap = a.unitType === NP ? 0 : 1;
  const bp = b.unitType === NP ? 0 : 1;
  if (ap !== bp) return ap - bp;
  return a.fullName.localeCompare(b.fullName);
});

const catalog: Catalog = {
  meta: {
    generatedAt: new Date().toISOString(),
    count: parks.length,
    source: "seed",
    note: "Bundled seed catalog. Run `npm run ingest` with a free NPS_API_KEY to load all ~474 NPS units.",
  },
  parks,
};

const OUT = path.join(process.cwd(), "data", "catalog.json");
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(catalog, null, 0));
console.log(`Wrote seed catalog: ${parks.length} units -> ${OUT}`);
