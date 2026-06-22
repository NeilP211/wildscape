import { NextRequest } from "next/server";
import { getPark } from "@/lib/catalog";
import { jsonCached, notFound } from "@/lib/http";
import { getWikiSummary, getWikiGallery } from "@/lib/sources/wikipedia";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ parkCode: string }> },
) {
  const { parkCode } = await ctx.params;
  const park = getPark(parkCode);
  if (!park) return notFound("Unknown park");
  const [summary, gallery] = await Promise.all([
    getWikiSummary(park.fullName),
    getWikiGallery(park.fullName),
  ]);
  return jsonCached({ parkCode, summary, gallery }, 86400);
}
