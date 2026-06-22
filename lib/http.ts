import { NextResponse } from "next/server";

/** JSON response with sensible shared-cache headers for our (already cached)
 *  aggregated data. Per-location data is identical across users, so a short
 *  s-maxage with stale-while-revalidate is safe and fast. */
export function jsonCached(body: unknown, sMaxAge = 300) {
  return NextResponse.json(body, {
    headers: {
      "Cache-Control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${sMaxAge * 4}`,
    },
  });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}
