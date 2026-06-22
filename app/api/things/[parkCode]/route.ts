import { NextRequest } from "next/server";
import { getPark } from "@/lib/catalog";
import { jsonCached, notFound } from "@/lib/http";
import {
  getThingsToDo,
  getNpsCampgrounds,
  getVisitorCenters,
  getWebcams,
} from "@/lib/sources/nps";
import { getCampgrounds } from "@/lib/sources/ridb";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ parkCode: string }> },
) {
  const { parkCode } = await ctx.params;
  const park = getPark(parkCode);
  if (!park) return notFound("Unknown park");

  const [thingsToDo, npsCampgrounds, visitorCenters, webcams, recCampgrounds] =
    await Promise.all([
      getThingsToDo(parkCode),
      getNpsCampgrounds(parkCode),
      getVisitorCenters(parkCode),
      getWebcams(parkCode),
      park.lat != null && park.lng != null
        ? getCampgrounds(park.lat, park.lng)
        : Promise.resolve(null),
    ]);

  return jsonCached(
    { parkCode, thingsToDo, npsCampgrounds, visitorCenters, webcams, recCampgrounds },
    3600,
  );
}
