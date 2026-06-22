import { NextRequest } from "next/server";
import { getPark } from "@/lib/catalog";
import { jsonCached, notFound } from "@/lib/http";
import { getBiodiversity } from "@/lib/sources/gbif";
import { getObservations } from "@/lib/sources/inaturalist";
import { getBirds } from "@/lib/sources/ebird";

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
  const { lat, lng } = park;
  const [gbif, inat, ebird] = await Promise.all([
    getBiodiversity(lat, lng),
    getObservations(lat, lng),
    getBirds(lat, lng),
  ]);
  return jsonCached({ parkCode, gbif, inat, ebird }, 1800);
}
