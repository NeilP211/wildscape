import { NextRequest, NextResponse } from "next/server";
import { badRequest } from "@/lib/http";
import { getRoute } from "@/lib/sources/osrm";
import type { LatLng } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { coords?: LatLng[] };
  try {
    body = await req.json();
  } catch {
    return badRequest("Invalid JSON body");
  }
  const coords = body.coords;
  if (!Array.isArray(coords) || coords.length < 2) {
    return badRequest("Provide at least two {lat,lng} coordinates");
  }
  const clean = coords
    .filter((c) => c && Number.isFinite(c.lat) && Number.isFinite(c.lng))
    .slice(0, 25);
  if (clean.length < 2) return badRequest("Not enough valid coordinates");

  const route = await getRoute(clean);
  // Clients read the bare result (estimated flag included), not the cache wrapper.
  return NextResponse.json(route.data);
}
