import { NextResponse } from "next/server";
import { getParks, loadCatalog, catalogFacets } from "@/lib/catalog";

// The catalog is a static on-disk snapshot; safe to cache aggressively.
export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json({
    meta: loadCatalog().meta,
    facets: catalogFacets(),
    parks: getParks(),
  });
}
