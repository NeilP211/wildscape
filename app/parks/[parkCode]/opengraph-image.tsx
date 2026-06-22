import { ImageResponse } from "next/og";
import { getPark } from "@/lib/catalog";
import { stateNames } from "@/lib/us-states";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Wildscape park";

export default async function Image({ params }: { params: Promise<{ parkCode: string }> }) {
  const { parkCode } = await params;
  const park = getPark(parkCode);
  const name = park?.fullName ?? "Wildscape";
  const sub = park ? `${park.designation || park.unitType} · ${stateNames(park.states)}` : "National Parks Explorer";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #112e21 0%, #173f2d 55%, #081b13 100%)",
          color: "#faf6ee",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "#226845", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 20, height: 20, borderRadius: 4, background: "#e3814b" }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 4, color: "#f0a878" }}>WILDSCAPE</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 1000 }}>{name}</div>
          <div style={{ fontSize: 34, color: "#d8ba7e", marginTop: 24 }}>{sub}</div>
        </div>
        <div style={{ fontSize: 26, color: "#abd6bd" }}>Live weather · wildlife · trails · trip planning</div>
      </div>
    ),
    size,
  );
}
