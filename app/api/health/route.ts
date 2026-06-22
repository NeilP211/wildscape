import { NextResponse } from "next/server";
import { featureFlags } from "@/lib/env";
import { cacheStats } from "@/lib/cache";
import { loadCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    features: featureFlags(),
    cache: cacheStats(),
    catalog: loadCatalog().meta,
    time: new Date().toISOString(),
  });
}
