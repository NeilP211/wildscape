import { NextRequest } from "next/server";
import { getPark } from "@/lib/catalog";
import { jsonCached, notFound } from "@/lib/http";
import { getTrails } from "@/lib/sources/overpass";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ parkCode: string }> },
) {
  const { parkCode } = await ctx.params;
  const park = getPark(parkCode);
  if (!park) return notFound("Unknown park");
  if (park.lat == null || park.lng == null) {
    return jsonCached({ parkCode, location: null });
  }
  const trails = await getTrails(park.lat, park.lng);
  return jsonCached({ parkCode, trails }, 3600);
}
