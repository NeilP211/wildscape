"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Park } from "@/types/park";

// Keyless OpenStreetMap raster style. Glyphs come from MapLibre's free demotiles
// endpoint so cluster-count labels render even without a vector tile key.
const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

function toFeatureCollection(parks: Park[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: parks
      .filter((p) => p.lat != null && p.lng != null)
      .map((p) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.lng as number, p.lat as number] },
        properties: { parkCode: p.parkCode, name: p.fullName, unitType: p.unitType },
      })),
  };
}

export interface ParkMapProps {
  parks: Park[];
  activeParkCode?: string | null;
  onSelectPark?: (parkCode: string) => void;
  onHoverPark?: (parkCode: string | null) => void;
  className?: string;
  fitOnLoad?: boolean;
}

export default function ParkMap({
  parks,
  activeParkCode,
  onSelectPark,
  onHoverPark,
  className,
  fitOnLoad = true,
}: ParkMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const loadedRef = useRef(false);
  // Keep latest callbacks without re-initializing the map.
  const cbRef = useRef({ onSelectPark, onHoverPark });
  cbRef.current = { onSelectPark, onHoverPark };

  // Init once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OSM_STYLE,
      center: [-98.5, 39.5],
      zoom: 3,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.GeolocateControl({ trackUserLocation: false }), "top-right");

    map.on("load", () => {
      map.addSource("parks", {
        type: "geojson",
        data: toFeatureCollection(parks),
        cluster: true,
        clusterMaxZoom: 9,
        clusterRadius: 48,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "parks",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": ["step", ["get", "point_count"], "#2f8456", 25, "#226845", 100, "#173f2d"],
          "circle-radius": ["step", ["get", "point_count"], 16, 25, 22, 100, 30],
          "circle-stroke-width": 2,
          "circle-stroke-color": "rgba(255,255,255,0.7)",
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "parks",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["Noto Sans Regular"],
          "text-size": 12,
        },
        paint: { "text-color": "#ffffff" },
      });
      map.addLayer({
        id: "unclustered",
        type: "circle",
        source: "parks",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#c75d2c",
          "circle-radius": 6,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "active-point",
        type: "circle",
        source: "parks",
        filter: ["==", ["get", "parkCode"], activeParkCode ?? "__none__"],
        paint: {
          "circle-color": "#e3814b",
          "circle-radius": 10,
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff",
        },
      });

      loadedRef.current = true;

      if (fitOnLoad) {
        const pts = parks.filter((p) => p.lat != null && p.lng != null);
        if (pts.length > 1) {
          const bounds = new maplibregl.LngLatBounds();
          pts.forEach((p) => bounds.extend([p.lng as number, p.lat as number]));
          map.fitBounds(bounds, { padding: 60, maxZoom: 8, duration: 0 });
        } else if (pts.length === 1) {
          map.setCenter([pts[0].lng as number, pts[0].lat as number]);
          map.setZoom(8);
        }
      }

      map.on("click", "clusters", async (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        const clusterId = features[0]?.properties?.cluster_id;
        if (clusterId == null) return;
        const src = map.getSource("parks") as maplibregl.GeoJSONSource;
        try {
          const zoom = await src.getClusterExpansionZoom(clusterId);
          const geom = features[0].geometry as GeoJSON.Point;
          map.easeTo({ center: geom.coordinates as [number, number], zoom });
        } catch {
          /* ignore */
        }
      });

      const handlePoint = (e: maplibregl.MapLayerMouseEvent) => {
        const code = e.features?.[0]?.properties?.parkCode as string | undefined;
        if (code) cbRef.current.onSelectPark?.(code);
      };
      map.on("click", "unclustered", handlePoint);
      map.on("click", "active-point", handlePoint);

      map.on("mouseenter", "unclustered", (e) => {
        map.getCanvas().style.cursor = "pointer";
        const code = e.features?.[0]?.properties?.parkCode as string | undefined;
        if (code) cbRef.current.onHoverPark?.(code);
      });
      map.on("mouseleave", "unclustered", () => {
        map.getCanvas().style.cursor = "";
        cbRef.current.onHoverPark?.(null);
      });
      map.on("mouseenter", "clusters", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "clusters", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update data when the park list changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    const src = map.getSource("parks") as maplibregl.GeoJSONSource | undefined;
    src?.setData(toFeatureCollection(parks));
  }, [parks]);

  // Update the active highlight + fly to it.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    if (map.getLayer("active-point")) {
      map.setFilter("active-point", ["==", ["get", "parkCode"], activeParkCode ?? "__none__"]);
    }
  }, [activeParkCode]);

  return <div ref={containerRef} className={className} aria-label="Map of park units" role="application" />;
}
