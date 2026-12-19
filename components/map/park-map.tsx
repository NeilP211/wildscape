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

export interface MapView {
  lng: number;
  lat: number;
  zoom: number;
}

export interface ParkMapProps {
  parks: Park[];
  activeParkCode?: string | null;
  onSelectPark?: (parkCode: string) => void;
  onHoverPark?: (parkCode: string | null) => void;
  onViewChange?: (view: MapView) => void;
  initialView?: MapView | null;
  /** Optional GeoJSON [lng,lat] line to draw (trip route). */
  routeGeometry?: [number, number][] | null;
  className?: string;
  fitOnLoad?: boolean;
}

export default function ParkMap({
  parks,
  activeParkCode,
  onSelectPark,
  onHoverPark,
  onViewChange,
  initialView,
  routeGeometry,
  className,
  fitOnLoad = true,
}: ParkMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const loadedRef = useRef(false);
  // Keep latest callbacks without re-initializing the map.
  const cbRef = useRef({ onSelectPark, onHoverPark, onViewChange });
  useEffect(() => {
    cbRef.current = { onSelectPark, onHoverPark, onViewChange };
  });
  // Latest data too: "load" fires later, after updates the effects below skipped.
  const dataRef = useRef({ parks, routeGeometry, activeParkCode });
  useEffect(() => {
    dataRef.current = { parks, routeGeometry, activeParkCode };
  });

  // Init once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OSM_STYLE,
      center: initialView ? [initialView.lng, initialView.lat] : [-98.5, 39.5],
      zoom: initialView ? initialView.zoom : 3,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.GeolocateControl({ trackUserLocation: false }), "top-right");

    map.on("load", () => {
      const { parks, routeGeometry, activeParkCode } = dataRef.current;
      map.addSource("parks", {
        type: "geojson",
        data: toFeatureCollection(parks),
        cluster: true,
        clusterMaxZoom: 9,
        clusterRadius: 48,
      });

      map.addSource("route", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: routeGeometry ?? [] },
        },
      });
      map.addLayer({
        id: "route-line",
        type: "line",
        source: "route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#c75d2c", "line-width": 4, "line-opacity": 0.85 },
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

      if (cbRef.current.onViewChange) {
        map.on("moveend", () => {
          const c = map.getCenter();
          cbRef.current.onViewChange?.({ lng: c.lng, lat: c.lat, zoom: map.getZoom() });
        });
      }

      if (fitOnLoad && !initialView) {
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

  // Update the route line + fit to it.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    const src = map.getSource("route") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: routeGeometry ?? [] },
    });
    if (routeGeometry && routeGeometry.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      routeGeometry.forEach((c) => bounds.extend(c as [number, number]));
      map.fitBounds(bounds, { padding: 70, maxZoom: 9, duration: 600 });
    }
  }, [routeGeometry]);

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
