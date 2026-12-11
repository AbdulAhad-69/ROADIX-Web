"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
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
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;inset:0;border:2px solid #DC2626;background:rgba(220,38,38,0.16);"></span>
      <span style="width:10px;height:10px;background:#DC2626;border:2px solid #FFFFFF;box-shadow:0 0 0 1px #0F2447;"></span>
    </div>`,
  });
}

export function DhakaLocationMap({
  latitude,
  longitude,
  interactive = true,
  onChange,
  heightClassName = "h-[320px] sm:h-[360px]",
}: DhakaLocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);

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
      scrollWheelZoom: interactive,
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

    return () => {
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
      animate: true,
    });
  }, [latitude, longitude, interactive]);

  return (
    <div
      className={`relative w-full isolate overflow-hidden border border-roadix-navy/25 bg-surface-subtle ${heightClassName}`}
    >
      <div
        ref={containerRef}
        aria-label="Dhaka breakdown location map"
        className="h-full w-full"
      />
    </div>
  );
}
