"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BatteryCharging,
  Check,
  Crosshair,
  Disc,
  Flame,
  Fuel,
  MapPinOff,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import { ROADIX_EASE, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import {
  DHAKA_DEFAULT_COORDS,
  REQUEST_STATUS_LABELS,
  SERVICE_CATEGORIES,
  VEHICLE_TYPES,
  type ServiceCategoryId,
  type VehicleType,
} from "@/shared/constants/roadix";
import type { RequestListItem, VehicleSummary } from "@/shared/types/requests";
import { createRequestSchema } from "@/shared/validators/requests";
import type { UploadedImage } from "@/shared/validators/uploads";

const DynamicDhakaLocationMap = dynamic(
  () => import("./DhakaLocationMap").then((mod) => mod.DhakaLocationMap),
  {
    ssr: false,
    loading: () => (
      <div className="bg-blueprint-grid flex h-[320px] w-full items-center justify-center border border-roadix-navy/25 bg-surface-subtle sm:h-[360px]">
        <span className="font-mono text-xs tracking-[0.1em] text-roadix-navy/70 uppercase">
          Initializing Dhaka Map...
        </span>
      </div>
    ),
  },
);

interface SosIntakeFormProps {
  initialCategory: ServiceCategoryId;
  userName: string;
  savedVehicles: VehicleSummary[];
  recentRequests?: RequestListItem[];
}

const CATEGORY_ICONS: Record<ServiceCategoryId, typeof BatteryCharging> = {
  battery_electrical: BatteryCharging,
  puncture: Disc,
  overheating_engine: Flame,
  fuel: Fuel,
  towing: Truck,
  other: Wrench,
};

export function SosIntakeForm({
  initialCategory,
  userName,
  savedVehicles,
  recentRequests = [],
}: SosIntakeFormProps) {
  const router = useRouter();

  const defaultVehicle =
    savedVehicles.find((v) => v.isPrimary) ?? savedVehicles[0] ?? null;

  const [categoryId, setCategoryId] = useState<ServiceCategoryId>(initialCategory);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    defaultVehicle ? defaultVehicle.id : "",
  );
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    defaultVehicle ? defaultVehicle.vehicleType : "passenger_car",
  );
  const [locationDescription, setLocationDescription] = useState("");
  const [landmarkNotes, setLandmarkNotes] = useState("");
  const [issueNotes, setIssueNotes] = useState("");
  const [latitude, setLatitude] = useState<number | null>(
    DHAKA_DEFAULT_COORDS.latitude,
  );
  const [longitude, setLongitude] = useState<number | null>(
    DHAKA_DEFAULT_COORDS.longitude,
  );
  const [photos, setPhotos] = useState<UploadedImage[]>([]);

  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | undefined>(undefined);

  const selectedCategory =
    SERVICE_CATEGORIES.find((c) => c.id === categoryId) ?? SERVICE_CATEGORIES[0];
  const selectedVehicleLabel =
    VEHICLE_TYPES.find((v) => v.id === vehicleType)?.label ?? "Passenger Car";

  function handleVehicleDropdownChange(nextId: string) {
    setSelectedVehicleId(nextId);
    const match = savedVehicles.find((v) => v.id === nextId);
    if (match) {
      setVehicleType(match.vehicleType);
    }
  }

  function handleUseGps() {
    setGeoNotice(null);
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoNotice(
        "Browser GPS is unavailable here. Click anywhere on the map or drag the pin manually.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Math.round(position.coords.latitude * 1_000_000) / 1_000_000;
        const lng = Math.round(position.coords.longitude * 1_000_000) / 1_000_000;
        setLatitude(lat);
        setLongitude(lng);
        setGeoNotice("GPS coordinates updated. Drag the pin if you need finer placement.");
        setLocating(false);
      },
      (geoErr) => {
        const message =
          geoErr.code === geoErr.PERMISSION_DENIED
            ? "Location permission denied. Click the map to place the pin manually or enter road landmarks."
            : "Could not read GPS signal. Click the map to drop your pin manually.";
        setGeoNotice(message);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }

  function handleTogglePin() {
    setGeoNotice(null);
    if (latitude !== null && longitude !== null) {
      setLatitude(null);
      setLongitude(null);
    } else {
      setLatitude(DHAKA_DEFAULT_COORDS.latitude);
      setLongitude(DHAKA_DEFAULT_COORDS.longitude);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLocationError(undefined);

    const parsed = createRequestSchema.safeParse({
      categoryId,
      vehicleType,
      vehicleId: selectedVehicleId ? selectedVehicleId : null,
      locationDescription,
      landmarkNotes,
      issueNotes,
      latitude,
      longitude,
      photos,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      if (firstIssue?.path[0] === "locationDescription") {
        setLocationError(firstIssue.message);
      }
      setError(firstIssue?.message ?? "Review the SOS request fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ request: { id: string } }>("/api/v1/requests", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      router.push(`/requests/${res.request.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not dispatch SOS request.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Bar */}
      <div className="mb-8 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-roadix-red uppercase">
              [ DISPATCH {"//"} EMERGENCY SOS INTAKE ]
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-4xl">
              Request Roadside Assistance
            </h1>
          </div>
          <Badge variant="softNavy" className="py-1">
            Motorist: {userName}
          </Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Select your breakdown type, pin or describe your exact road position in
          Dhaka, and optionally attach photos so a verified workshop can dispatch
          the right equipment.
        </p>
      </div>

      {recentRequests.length > 0 ? (
        <section
          aria-label="Recent SOS requests"
          className="mb-8 border border-roadix-navy/25 bg-surface-subtle p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
              [ YOUR RECENT SOS DISPATCHES ]
            </p>
            <span className="font-mono text-[11px] text-muted-foreground uppercase">
              Latest {recentRequests.length}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentRequests.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 border border-border bg-white p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-roadix-navy">
                      RDX-{item.id.slice(0, 8).toUpperCase()}
                    </span>
                    <Badge
                      variant={
                        item.status === "cancelled" || item.status === "escalated_towing"
                          ? "red"
                          : item.status === "requested"
                            ? "softRed"
                            : "softNavy"
                      }
                    >
                      {REQUEST_STATUS_LABELS[item.status]}
                    </Badge>
                  </div>
                  <p className="font-display text-sm font-semibold text-roadix-navy-deep">
                    {item.categoryLabel}
                  </p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {item.locationDescription}
                  </p>
                </div>
                <Link
                  href={`/requests/${item.id}`}
                  className="inline-flex items-center justify-between border border-roadix-navy/25 bg-surface-subtle px-3 py-1.5 font-mono text-[11px] font-medium text-roadix-navy uppercase transition hover:border-roadix-navy hover:bg-roadix-navy hover:text-white"
                >
                  <GlitchText text="OPEN TRACKER" />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid gap-8 lg:grid-cols-12 lg:items-start"
        noValidate
      >
        {/* Left Column: Structured SOS Form */}
        <StaggerGroup
          immediate
          staggerDelay={0.07}
          className="space-y-8 lg:col-span-7"
        >
          {/* Section 01: Breakdown Category */}
          <StaggerItem>
            <section className="space-y-3 border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                    01 {"//"} BREAKDOWN CATEGORY
                  </p>
                  <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                    What happened on the road?
                  </h2>
                </div>
                <Badge variant="outline">{selectedCategory.label}</Badge>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {SERVICE_CATEGORIES.map((category) => {
                  const Icon = CATEGORY_ICONS[category.id];
                  const active = categoryId === category.id;
                  return (
                    <motion.button
                      key={category.id}
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => setCategoryId(category.id)}
                      aria-pressed={active}
                      className={`group flex cursor-pointer items-start gap-3 border p-3.5 text-left transition ${
                        active
                          ? "border-roadix-navy bg-roadix-navy text-white"
                          : "border-border bg-surface-subtle text-roadix-navy-deep hover:border-roadix-navy/60 hover:bg-white"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                          active
                            ? "border-roadix-red bg-roadix-red text-white"
                            : "border-roadix-navy/20 bg-white text-roadix-navy"
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="flex items-center justify-between gap-2 font-display text-sm font-semibold">
                          <span>{category.label}</span>
                          {active ? (
                            <Check className="h-4 w-4 shrink-0 text-roadix-red" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span
                          className={`block text-xs leading-snug ${
                            active ? "text-blue-100" : "text-muted-foreground"
                          }`}
                        >
                          {category.description}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          </StaggerItem>

          {/* Section 02: Vehicle Class & Saved Vehicle */}
          <StaggerItem>
            <section className="space-y-4 border border-border bg-white p-5 sm:p-6">
            <div className="border-b border-border pb-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                02 {"//"} VEHICLE DETAILS
              </p>
              <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                Which vehicle needs dispatch?
              </h2>
            </div>

            {savedVehicles.length > 0 ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="saved-vehicle"
                  className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
                >
                  Saved Garage Vehicle (Optional)
                </label>
                <select
                  id="saved-vehicle"
                  value={selectedVehicleId}
                  onChange={(e) => handleVehicleDropdownChange(e.target.value)}
                  className="w-full border border-input bg-white px-3.5 py-2.5 text-sm text-roadix-navy-deep transition focus:border-roadix-navy focus:ring-2 focus:ring-roadix-navy/20 focus:outline-none"
                >
                  <option value="">Not listed / Enter vehicle class manually</option>
                  {savedVehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model}
                      {v.year ? ` (${v.year})` : ""} — {v.licensePlate}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <span className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase">
                Vehicle Class
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {VEHICLE_TYPES.map((vt) => {
                  const active = vehicleType === vt.id;
                  return (
                    <motion.button
                      key={vt.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => setVehicleType(vt.id)}
                      aria-pressed={active}
                      className={`relative cursor-pointer border px-3 py-2.5 text-left font-mono text-xs font-medium tracking-[0.06em] uppercase transition-colors ${
                        active
                          ? "border-roadix-navy text-white"
                          : "border-border bg-surface-subtle text-roadix-navy hover:border-roadix-navy/60 hover:bg-white"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="sos-vehicle-active"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 bg-roadix-navy"
                        />
                      ) : null}
                      <span className="relative z-10">{vt.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
            </section>
          </StaggerItem>

          {/* Section 03: Location Description, Notes & Photos */}
          <StaggerItem>
            <section className="space-y-4 border border-border bg-white p-5 sm:p-6">
            <div className="border-b border-border pb-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                03 {"//"} LOCATION &amp; DIAGNOSTIC NOTES
              </p>
              <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                Describe where you are &amp; symptoms
              </h2>
            </div>

            <Input
              id="location-description"
              label="Road / Street Address *"
              placeholder="e.g., Gulshan Avenue near Circle 2, southbound lane"
              value={locationDescription}
              onChange={(e) => {
                setLocationDescription(e.target.value);
                if (locationError) setLocationError(undefined);
              }}
              error={locationError}
              required
            />

            <Input
              id="landmark-notes"
              label="Nearby Landmark (Optional)"
              placeholder="e.g., Opposite Pink City Shopping Complex, beside traffic box"
              value={landmarkNotes}
              onChange={(e) => setLandmarkNotes(e.target.value)}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="issue-notes"
                className="block font-tech text-xs font-medium tracking-[0.09em] text-roadix-navy uppercase"
              >
                Symptom Notes (Optional)
              </label>
              <textarea
                id="issue-notes"
                rows={3}
                placeholder="e.g., Starter clicks once, dashboard lights flicker; car is safely pulled to the shoulder."
                value={issueNotes}
                onChange={(e) => setIssueNotes(e.target.value)}
                className="w-full border border-input bg-white px-3.5 py-2.5 text-sm text-roadix-navy-deep placeholder:text-slate-400 transition hover:border-roadix-navy/60 focus:border-roadix-navy focus:ring-2 focus:ring-roadix-navy/20 focus:outline-none"
              />
            </div>

            <div className="border-t border-border pt-4">
              <ImageUploadField
                id="sos-photos"
                label="Breakdown Photos (Optional, Max 3)"
                hint="Upload clear photos of the dashboard warning, tire, or engine bay (JPG, PNG, WebP up to 5 MB each)."
                folder="roadix/requests"
                maxFiles={3}
                value={photos}
                onChange={setPhotos}
              />
            </div>
            </section>
          </StaggerItem>
        </StaggerGroup>

        {/* Right Column: Interactive Map Pin + Dispatch Summary */}
        <aside className="space-y-5 lg:col-span-5 lg:sticky lg:top-20">
          {/* L-Bracketed Map Frame */}
          <div className="relative border border-roadix-navy/25 bg-white p-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-px -bottom-px h-3 w-3 border-r-2 border-b-2 border-roadix-red"
            />

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                  [ LIVE PIN {"//"} DHAKA OSM ]
                </p>
                <p className="text-xs text-muted-foreground">
                  Click the map or drag the red marker to adjust position.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseGps}
                  disabled={locating}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-roadix-navy bg-roadix-navy px-2.5 py-1.5 font-mono text-[11px] font-medium text-white uppercase transition hover:bg-roadix-navy-mid disabled:opacity-50"
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  <GlitchText text={locating ? "Locating..." : "Use GPS"} />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePin}
                  className="inline-flex cursor-pointer items-center gap-1 border border-border bg-surface-subtle px-2.5 py-1.5 font-mono text-[11px] font-medium text-roadix-navy uppercase transition hover:border-roadix-navy"
                >
                  <MapPinOff className="h-3.5 w-3.5" aria-hidden="true" />
                  {latitude !== null ? "Clear Pin" : "Drop Pin"}
                </button>
              </div>
            </div>

            <DynamicDhakaLocationMap
              latitude={latitude}
              longitude={longitude}
              interactive
              onChange={(coords) => {
                setLatitude(coords.latitude);
                setLongitude(coords.longitude);
                setGeoNotice(null);
              }}
            />

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 font-mono text-[11px]">
              <div className="bg-surface-subtle px-2.5 py-1.5">
                <span className="text-muted-foreground">LAT: </span>
                <span className="font-semibold text-roadix-navy-deep">
                  {latitude !== null ? latitude.toFixed(6) : "MANUAL ONLY"}
                </span>
              </div>
              <div className="bg-surface-subtle px-2.5 py-1.5">
                <span className="text-muted-foreground">LNG: </span>
                <span className="font-semibold text-roadix-navy-deep">
                  {longitude !== null ? longitude.toFixed(6) : "NO PIN"}
                </span>
              </div>
            </div>

            <AnimatePresence>
              {geoNotice ? (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: ROADIX_EASE }}
                  role="status"
                  className="mt-2.5 border border-roadix-navy/25 bg-roadix-navy-soft px-3 py-2 text-xs text-roadix-navy"
                >
                  {geoNotice}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Summary & Emergency Dispatch CTA */}
          <div className="space-y-4 border border-roadix-navy/25 bg-surface-subtle p-5">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
                [ DISPATCH SUMMARY ]
              </span>
              <span className="font-mono text-[11px] font-semibold text-roadix-red uppercase">
                CASH ON COMPLETION
              </span>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="font-mono text-muted-foreground uppercase">Category</dt>
                <dd className="font-semibold text-roadix-navy-deep">
                  {selectedCategory.label}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-mono text-muted-foreground uppercase">Vehicle</dt>
                <dd className="font-semibold text-roadix-navy-deep">
                  {selectedVehicleLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-mono text-muted-foreground uppercase">Map Pin</dt>
                <dd className="font-mono font-medium text-roadix-navy-deep">
                  {latitude !== null && longitude !== null
                    ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
                    : "Road address only"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-mono text-muted-foreground uppercase">Photos</dt>
                <dd className="font-mono font-medium text-roadix-navy-deep">
                  {photos.length} / 3 attached
                </dd>
              </div>
            </dl>

            <div className="flex items-start gap-2.5 border border-roadix-navy/15 bg-white p-3 text-xs text-roadix-navy">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-roadix-red"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                <strong>Quote-Approval Safeguard:</strong> Your assigned mechanic must
                submit an itemized BDT quote for your approval before repair work
                begins.
              </p>
            </div>

            <AnimatePresence>
              {error ? (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: ROADIX_EASE }}
                  role="alert"
                  className="border border-roadix-red/40 bg-roadix-red-soft px-3.5 py-2.5 text-xs font-medium text-roadix-red-dark"
                >
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <ChamferButton
              type="submit"
              label={submitting ? "DISPATCHING SOS..." : "DISPATCH EMERGENCY SOS"}
              variant="emergency"
              fullWidth
              disabled={submitting}
            />
          </div>
        </aside>
      </form>
    </div>
  );
}
