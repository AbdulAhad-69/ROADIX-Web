"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Minus, Plus } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { DHAKA_DEFAULT_COORDS } from "@/shared/constants/roadix";

interface DhakaLocationMapProps {
  latitude: number | null;
  longitude: number | null;
  interactive?: boolean;
  onChange?: (coords: { latitude: number; longitude: number }) => void;
  heightClassName?: string;
}

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function createRoadixMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: "roadix-map-pin",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;inset:0;border-radius:9999px;border:2px solid #DC2626;background:rgba(220,38,38,0.18);box-shadow:0 4px 12px rgba(220,38,38,0.24);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#DC2626;border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(11,25,44,0.35);"></span>
    </div>`,
  });
}

export function DhakaLocationMap({
  latitude,
  longitude,
  interactive = true,
  onChange,
  heightClassName = "h-[280px] sm:h-[340px]",
}: DhakaLocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const initialLat = latitude ?? DHAKA_DEFAULT_COORDS.latitude;
    const initialLng = longitude ?? DHAKA_DEFAULT_COORDS.longitude;

    const map = L.map(container, {
      center: [initialLat, initialLng],
      zoom: latitude !== null && longitude !== null ? 15 : 13,
      scrollWheelZoom: false,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    if (interactive) {
      map.on("click", (event: L.LeafletMouseEvent) => {
        onChangeRef.current?.({
          latitude: roundCoord(event.latlng.lat),
          longitude: roundCoord(event.latlng.lng),
        });
      });
    }

    mapRef.current = map;
    const rafId = requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      cancelAnimationFrame(rafId);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Mount once per interactive mode; coordinate updates are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (latitude === null || longitude === null) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (!markerRef.current) {
      const marker = L.marker([latitude, longitude], {
        icon: createRoadixMarkerIcon(),
        draggable: interactive,
      }).addTo(map);

      if (interactive) {
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onChangeRef.current?.({
            latitude: roundCoord(pos.lat),
            longitude: roundCoord(pos.lng),
          });
        });
      }

      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([latitude, longitude]);
    }

    map.setView([latitude, longitude], Math.max(map.getZoom(), 14), {
      animate: !prefersReducedMotion,
    });
  }, [latitude, longitude, interactive, prefersReducedMotion]);

  return (
    <div className="space-y-2.5">
      <div
        className={`relative w-full isolate overflow-hidden rounded-2xl border border-border/80 bg-surface-subtle shadow-soft-sm ${heightClassName}`}
      >
        <div
          ref={containerRef}
          aria-label="Breakdown location map"
          className="h-full w-full"
        />

        {/* Accessible 44x44px zoom buttons so page scrolling is never hijacked */}
        <div
          className="absolute top-3 right-3 z-[1000] flex flex-col gap-1.5"
          role="group"
          aria-label="Map zoom controls"
        >
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Zoom in map"
            className="surface-frosted inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-border/90 text-roadix-navy-deep shadow-soft-sm transition hover:border-roadix-navy hover:bg-roadix-navy hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Zoom out map"
            className="surface-frosted inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-border/90 text-roadix-navy-deep shadow-soft-sm transition hover:border-roadix-navy hover:bg-roadix-navy hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
          >
            <Minus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {interactive ? (
        <p className="text-sm leading-relaxed text-slate-600">
          Tap anywhere on the map or drag the red pin to your exact spot. Use the{" "}
          <span className="font-semibold text-roadix-navy">+</span> and{" "}
          <span className="font-semibold text-roadix-navy">-</span> buttons to zoom.
        </p>
      ) : null}
    </div>
  );
}
