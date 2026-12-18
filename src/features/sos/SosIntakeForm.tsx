"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  Bike,
  Car,
  Crosshair,
  Disc,
  Flame,
  Fuel,
  MapPin,
  MapPinOff,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ImageUploadField } from "@/components/media/ImageUploadField";
import {
  AnimatedCheckmark,
  MapSkeletonHandoff,
  SquashToggleWrap,
} from "@/components/motion/MicroInteractions";
import { ROADIX_EASE, StatusPulse } from "@/components/motion/Reveal";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner } from "@/components/ui/feedback";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import {
  DHAKA_DEFAULT_COORDS,
  SERVICE_CATEGORIES,
  VEHICLE_TYPES,
  type RequestStatus,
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
      <MapSkeletonHandoff
        label="Loading Dhaka map..."
        heightClassName="h-[280px] sm:h-[340px]"
      />
    ),
  },
);

interface SosIntakeFormProps {
  initialCategory: ServiceCategoryId;
  userName: string;
  savedVehicles: VehicleSummary[];
  recentRequests?: RequestListItem[];
}

type WizardStep = 1 | 2 | 3;

const CATEGORY_UI_META: Record<
  ServiceCategoryId,
  {
    label: string;
    hint: string;
    icon: typeof BatteryCharging;
    medallionClass: string;
  }
> = {
  battery_electrical: {
    label: "Dead Battery & Electrical",
    hint: "Car won't start, dead battery, or flickering lights",
    icon: BatteryCharging,
    medallionClass: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  puncture: {
    label: "Flat Tire / Puncture",
    hint: "Flat tire, spare wheel change, or air leak",
    icon: Disc,
    medallionClass: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
  overheating_engine: {
    label: "Engine & Overheating",
    hint: "Engine overheating, smoke, or sudden stall",
    icon: Flame,
    medallionClass: "bg-rose-50 text-roadix-red border-rose-200/80",
  },
  fuel: {
    label: "Out of Fuel",
    hint: "Emergency petrol or diesel brought to your spot",
    icon: Fuel,
    medallionClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  towing: {
    label: "Towing & Recovery",
    hint: "Vehicle cannot move and needs a flatbed tow",
    icon: Truck,
    medallionClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  other: {
    label: "Other Mechanical Trouble",
    hint: "Brakes, belts, locks, or another road issue",
    icon: Wrench,
    medallionClass: "bg-slate-100 text-roadix-navy border-slate-200",
  },
};

const VEHICLE_UI_META: Record<
  VehicleType,
  {
    label: string;
    icon: typeof Car;
  }
> = {
  passenger_car: {
    label: "Passenger Car",
    icon: Car,
  },
  motorcycle: {
    label: "Motorcycle",
    icon: Bike,
  },
  light_commercial_vehicle: {
    label: "Light Van / Pickup",
    icon: Truck,
  },
};

const PLAIN_STATUS_LABELS: Record<RequestStatus, string> = {
  requested: "Finding Mechanic",
  assigned: "Mechanic Assigned",
  en_route: "On the Way",
  arrived: "Mechanic Arrived",
  diagnosing: "Checking Vehicle",
  quote_pending: "Price Quote Ready",
  quote_approved: "Price Approved",
  servicing: "Repair In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  escalated_towing: "Towing Arranged",
};

const STEPS: { id: WizardStep; shortLabel: string; title: string }[] = [
  { id: 1, shortLabel: "1. Problem & Vehicle", title: "Problem & Vehicle" },
  { id: 2, shortLabel: "2. Your Location", title: "Your Location" },
  { id: 3, shortLabel: "3. Notes & Send", title: "Notes & Send" },
];

export function SosIntakeForm({
  initialCategory,
  userName,
  savedVehicles,
  recentRequests = [],
}: SosIntakeFormProps) {
  const router = useRouter();
  const stepTopRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { toast } = useToast();

  const defaultVehicle =
    savedVehicles.find((v) => v.isPrimary) ?? savedVehicles[0] ?? null;

  const [step, setStep] = useState<WizardStep>(1);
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
  const lastCoordsRef = useRef<{ latitude: number; longitude: number }>({
    latitude: DHAKA_DEFAULT_COORDS.latitude,
    longitude: DHAKA_DEFAULT_COORDS.longitude,
  });
  const [photos, setPhotos] = useState<UploadedImage[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);

  const [locationError, setLocationError] = useState<string | undefined>(undefined);
  const [landmarkError, setLandmarkError] = useState<string | undefined>(undefined);
  const [issueNotesError, setIssueNotesError] = useState<string | undefined>(
    undefined,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedCategoryMeta = CATEGORY_UI_META[categoryId];
  const selectedVehicleLabel = VEHICLE_UI_META[vehicleType].label;
  const selectedSavedVehicle =
    savedVehicles.find((v) => v.id === selectedVehicleId) ?? null;

  const pinnedCoords =
    latitude !== null && longitude !== null
      ? { latitude, longitude }
      : null;
  const hasMapPin = pinnedCoords !== null;

  function scrollToStepTop() {
    stepTopRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }

  function goToStep(nextStep: WizardStep) {
    setStep(nextStep);
    scrollToStepTop();
  }

  function validateStep2Fields(): boolean {
    setLocationError(undefined);
    setLandmarkError(undefined);

    const parsed = createRequestSchema.safeParse({
      categoryId,
      vehicleType,
      vehicleId: selectedVehicleId ? selectedVehicleId : null,
      locationDescription,
      landmarkNotes,
      issueNotes: undefined,
      latitude,
      longitude,
      photos: [],
    });

    let valid = true;
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "locationDescription") {
          setLocationError(issue.message);
          valid = false;
        } else if (field === "landmarkNotes") {
          setLandmarkError(issue.message);
          valid = false;
        } else if (field === "latitude" || field === "longitude") {
          setGeoNotice({ tone: "error", text: issue.message });
          valid = false;
        }
      }
    }

    if (
      (latitude === null && longitude !== null) ||
      (latitude !== null && longitude === null)
    ) {
      setGeoNotice({
        tone: "error",
        text: "Please either set a complete map pin or switch to address-only mode.",
      });
      valid = false;
    }

    return valid;
  }

  function handleStepClick(targetStep: WizardStep) {
    setSubmitError(null);
    if (targetStep <= step) {
      goToStep(targetStep);
      return;
    }
    if (targetStep === 2) {
      goToStep(2);
      return;
    }
    if (targetStep === 3) {
      if (validateStep2Fields()) {
        goToStep(3);
      } else {
        goToStep(2);
      }
    }
  }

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
      const msg =
        "GPS is not available on this browser. Tap the map to place the pin or enter your road name below.";
      setGeoNotice({
        tone: "error",
        text: msg,
      });
      toast({
        title: "GPS unavailable",
        description: "Tap the map or enter your road address below.",
        variant: "warning",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Math.round(position.coords.latitude * 1_000_000) / 1_000_000;
        const lng = Math.round(position.coords.longitude * 1_000_000) / 1_000_000;
        setLatitude(lat);
        setLongitude(lng);
        lastCoordsRef.current = { latitude: lat, longitude: lng };
        setGeoNotice({
          tone: "info",
          text: "Found your location. Drag the red pin if you want to adjust your exact spot.",
        });
        toast({
          title: "GPS location detected",
          description: "Drag the red map pin if you need to fine-tune your spot.",
          variant: "success",
        });
        setLocating(false);
      },
      (geoErr) => {
        const message =
          geoErr.code === geoErr.PERMISSION_DENIED
            ? "Location permission was blocked. You can still tap the map to drop a pin or type your road name below."
            : "Could not get a GPS signal right now. Tap the map to place your pin or enter your road name below.";
        setGeoNotice({ tone: "error", text: message });
        toast({
          title: "Could not read GPS",
          description: "Tap the map or enter your road name below.",
          variant: "warning",
        });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }

  function handleTogglePin() {
    setGeoNotice(null);
    if (hasMapPin) {
      lastCoordsRef.current = {
        latitude: latitude ?? DHAKA_DEFAULT_COORDS.latitude,
        longitude: longitude ?? DHAKA_DEFAULT_COORDS.longitude,
      };
      setLatitude(null);
      setLongitude(null);
      setGeoNotice({
        tone: "info",
        text: "Map pin skipped. We will share your written road address and landmark with the mechanic.",
      });
      toast({
        title: "Switched to address-only mode",
        description: "Your written road name and landmark will guide the mechanic.",
        variant: "info",
      });
    } else {
      setLatitude(lastCoordsRef.current.latitude);
      setLongitude(lastCoordsRef.current.longitude);
      setGeoNotice({
        tone: "info",
        text: "Map pin turned on. Tap the map or drag the red pin to your exact spot.",
      });
      toast({
        title: "Map pin enabled",
        description: "Tap anywhere on the map or drag the pin to adjust.",
        variant: "info",
      });
    }
  }

  function handleStep2Next() {
    setSubmitError(null);
    if (!validateStep2Fields()) {
      toast({
        title: "Location details needed",
        description: "Please add your road or street name so a mechanic can find you.",
        variant: "warning",
      });
      return;
    }
    goToStep(3);
  }

  async function submitRequest() {
    if (isUploadingPhoto || submitting) return;

    setSubmitError(null);
    setLocationError(undefined);
    setLandmarkError(undefined);
    setIssueNotesError(undefined);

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
      let needsStep2 = false;
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "locationDescription") {
          setLocationError(issue.message);
          needsStep2 = true;
        } else if (field === "landmarkNotes") {
          setLandmarkError(issue.message);
          needsStep2 = true;
        } else if (field === "latitude" || field === "longitude") {
          setGeoNotice({ tone: "error", text: issue.message });
          needsStep2 = true;
        } else if (field === "issueNotes") {
          setIssueNotesError(issue.message);
        }
      }

      const firstMessage =
        parsed.error.issues[0]?.message ??
        "Please check the highlighted details before sending your request.";

      if (needsStep2) {
        toast({
          title: "Check your location details",
          description: firstMessage,
          variant: "warning",
        });
        goToStep(2);
        return;
      }

      setSubmitError(firstMessage);
      toast({
        title: "Please review your request",
        description: firstMessage,
        variant: "warning",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ request: { id: string } }>("/api/v1/requests", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      toast({
        title: "Help request sent",
        description: "Taking you to your live rescue tracker.",
        variant: "success",
      });
      router.push(`/requests/${res.request.id}`);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not send your help request. Please try again.";
      toast({
        title: "Could not send request",
        description: message,
        variant: "error",
      });
      const lower = message.toLowerCase();
      if (lower.includes("location") || lower.includes("landmark")) {
        if (lower.includes("landmark")) {
          setLandmarkError(message);
        } else {
          setLocationError(message);
        }
        goToStep(2);
      } else {
        setSubmitError(message);
      }
      setSubmitting(false);
    }
  }

  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (step === 1) {
      goToStep(2);
      return;
    }
    if (step === 2) {
      handleStep2Next();
      return;
    }
    void submitRequest();
  }

  const stepMotionProps = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.12 },
      }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.2, ease: ROADIX_EASE },
      };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Emergency Orientation Header */}
      <div className="mb-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-[20px] border border-roadix-navy/15 bg-gradient-to-r from-[#0F2447] via-[#0B192C] to-[#163361] p-5 text-white shadow-soft-md sm:items-center sm:p-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100">
              <StatusPulse tone="red" size="sm" />
              <span>Emergency Roadside Dispatch</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Get Roadside Help
            </h1>
            <p className="text-sm leading-relaxed text-blue-100/90">
              Free to request · Verified mechanics · You approve the exact BDT price first
            </p>
          </div>
          <Badge
            variant="softNavy"
            dot
            className="border-white/20 bg-white/12 px-3.5 py-1.5 text-xs text-white sm:text-sm"
          >
            Signed in as {userName}
          </Badge>
        </div>

        {/* Connected Concentric 3-Step Visual Progress Bar */}
        <nav
          aria-label="Help request steps"
          className="relative rounded-2xl border border-border/80 bg-white p-2 shadow-soft-sm sm:p-2.5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-14 left-14 hidden h-0.5 -translate-y-1/2 bg-border sm:block"
          >
            <div
              className="h-full rounded-full bg-roadix-navy transition-all duration-300"
              style={{
                width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
              }}
            />
          </div>

          <ol className="relative z-10 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
            {STEPS.map((item) => {
              const isCurrent = step === item.id;
              const isCompleted = step > item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleStepClick(item.id)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[11px] border px-3.5 py-2.5 text-left text-sm font-semibold transition-all duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red ${
                      isCurrent
                        ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-sm"
                        : isCompleted
                          ? "border-roadix-navy/25 bg-roadix-navy-soft text-roadix-navy hover:border-roadix-navy/50"
                          : "border-border/80 bg-surface-subtle text-slate-700 hover:border-roadix-navy/35 hover:bg-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        isCurrent
                          ? "bg-white text-roadix-navy-deep"
                          : isCompleted
                            ? "bg-roadix-navy text-white"
                            : "border border-border bg-white text-slate-600"
                      }`}
                    >
                      {isCompleted ? (
                        <AnimatedCheckmark className="h-3.5 w-3.5" />
                      ) : (
                        item.id
                      )}
                    </span>

                    <span className="min-w-0 flex-1 truncate">{item.title}</span>

                    {isCurrent ? (
                      <StatusPulse tone="red" size="sm" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Persistent At-a-Glance Selection Summary Bar on Steps 2 & 3 */}
        {step > 1 ? (
          <div
            aria-label="Current request selections"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-roadix-navy/15 bg-white px-4 py-3 text-sm shadow-soft-xs"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-2 font-semibold text-roadix-navy-deep">
                <selectedCategoryMeta.icon
                  className="h-4 w-4 text-roadix-red"
                  aria-hidden="true"
                />
                <span>{selectedCategoryMeta.label}</span>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-slate-700">
                {selectedVehicleLabel}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  locationDescription.trim().length >= 3
                    ? "text-status-success-ink"
                    : "text-amber-700"
                }`}
              >
                {hasMapPin ? (
                  <MapPin className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
                ) : (
                  <MapPinOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {locationDescription.trim().length >= 3
                    ? locationDescription.trim()
                    : hasMapPin
                      ? "Map pin placed — add road name"
                      : "Enter road address"}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => goToStep(1)}
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-[10px] px-3 text-xs font-semibold text-roadix-navy underline-offset-4 hover:bg-roadix-navy-soft hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
            >
              Change problem or vehicle
            </button>
          </div>
        ) : null}
      </div>

      {/* Recent Help Requests Strip */}
      {recentRequests.length > 0 ? (
        <section
          aria-label="Your recent help requests"
          className="mb-6 rounded-2xl border border-border/80 bg-white p-4 shadow-soft-sm sm:p-5"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <h2 className="font-display text-base font-bold text-roadix-navy-deep">
              Your Recent Help Requests
            </h2>
            <Badge variant="muted">Latest {recentRequests.length}</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentRequests.map((item) => {
              const label =
                CATEGORY_UI_META[item.categoryId]?.label ?? item.categoryLabel;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-surface-subtle/75 p-4 transition-all duration-200 hover:border-roadix-navy/30 hover:bg-white hover:shadow-soft-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-roadix-navy">
                        RDX-{item.id.slice(0, 8).toUpperCase()}
                      </span>
                      <Badge
                        dot
                        variant={
                          item.status === "cancelled" ||
                          item.status === "escalated_towing"
                            ? "red"
                            : item.status === "requested" ||
                                item.status === "quote_pending"
                              ? "softRed"
                              : "softNavy"
                        }
                      >
                        {PLAIN_STATUS_LABELS[item.status]}
                      </Badge>
                    </div>
                    <p className="font-display text-sm font-bold text-roadix-navy-deep">
                      {label}
                    </p>
                    <p className="line-clamp-1 text-sm text-slate-600">
                      {item.locationDescription}
                    </p>
                  </div>

                  <Link
                    href={`/requests/${item.id}`}
                    className="inline-flex min-h-11 items-center justify-between rounded-xl border border-roadix-navy/25 bg-white px-3.5 py-2 text-sm font-semibold text-roadix-navy shadow-soft-xs transition hover:border-roadix-navy hover:bg-roadix-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
                  >
                    <span>Track Request</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <div ref={stepTopRef} />

      <form onSubmit={handleFormSubmit} noValidate>
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step-1"
              {...stepMotionProps}
              className="space-y-6"
            >
              {/* Problem Selection */}
              <section className="space-y-5 rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-7">
                <div className="border-b border-border/70 pb-3.5">
                  <Badge variant="softRed" dot>
                    Step 1 of 3
                  </Badge>
                  <h2 className="mt-2 font-display text-xl font-bold text-roadix-navy-deep sm:text-2xl">
                    What went wrong?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Tap the problem that best describes what happened.
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {SERVICE_CATEGORIES.map((category) => {
                    const meta = CATEGORY_UI_META[category.id];
                    const Icon = meta.icon;
                    const active = categoryId === category.id;
                    return (
                      <SquashToggleWrap
                        key={category.id}
                        disabled={prefersReducedMotion}
                        className="h-full"
                      >
                        <button
                          type="button"
                          onClick={() => setCategoryId(category.id)}
                          aria-pressed={active}
                          className={`group flex h-full min-h-[88px] w-full cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red ${
                            active
                              ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-md ring-2 ring-roadix-navy/15"
                              : "border-[#CBD5E1] bg-[#F1F5FA] text-roadix-navy-deep shadow-soft-xs hover:-translate-y-0.5 hover:border-roadix-navy/45 hover:bg-[#E8EFF8] hover:shadow-soft-sm"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] border transition-colors ${
                              active
                                ? "border-roadix-red bg-roadix-red text-white shadow-soft-xs"
                                : meta.medallionClass
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1 space-y-1">
                            <span className="flex items-center justify-between gap-2 font-display text-base font-bold">
                              <span>{meta.label}</span>
                              <span
                                aria-hidden="true"
                                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                                  active
                                    ? "bg-roadix-red text-white"
                                    : "border-2 border-slate-300 bg-white"
                                }`}
                              >
                                {active ? (
                                  <AnimatedCheckmark className="h-3 w-3" strokeWidth={2.6} />
                                ) : null}
                              </span>
                            </span>
                            <span
                              className={`block text-sm leading-snug ${
                                active ? "text-blue-100" : "text-slate-600"
                              }`}
                            >
                              {meta.hint}
                            </span>
                          </span>
                        </button>
                      </SquashToggleWrap>
                    );
                  })}
                </div>
              </section>

              {/* Vehicle Selection */}
              <section className="space-y-4 rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-7">
                <div className="border-b border-border/70 pb-3.5">
                  <h2 className="font-display text-xl font-bold text-roadix-navy-deep">
                    Which vehicle needs help?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose your vehicle type so the mechanic brings the right tools.
                  </p>
                </div>

                {savedVehicles.length > 0 ? (
                  <Select
                    id="saved-vehicle"
                    label="Saved vehicle (Optional)"
                    value={selectedVehicleId}
                    onChange={(e) => handleVehicleDropdownChange(e.target.value)}
                  >
                    <option value="">
                      Not listed — pick vehicle type below
                    </option>
                    {savedVehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.make} {v.model}
                        {v.year ? ` (${v.year})` : ""} — {v.licensePlate}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <p className="inline-flex items-center gap-2 rounded-xl border border-roadix-navy/15 bg-roadix-navy-soft/45 px-3.5 py-2 text-xs font-medium text-roadix-navy sm:text-sm">
                    <Car className="h-4 w-4 shrink-0 text-roadix-red" aria-hidden="true" />
                    <span>
                      Tap your vehicle type below so the mechanic brings the right tools.
                    </span>
                  </p>
                )}

                <div className="space-y-2.5">
                  <span className="block font-sans text-sm font-semibold text-roadix-navy">
                    Vehicle Type
                  </span>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {VEHICLE_TYPES.map((vt) => {
                      const active = vehicleType === vt.id;
                      const meta = VEHICLE_UI_META[vt.id];
                      const Icon = meta.icon;
                      return (
                        <button
                          key={vt.id}
                          type="button"
                          onClick={() => setVehicleType(vt.id)}
                          aria-pressed={active}
                          className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red ${
                            active
                              ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-sm ring-2 ring-roadix-navy/15"
                              : "border-[#CBD5E1] bg-[#F1F5FA] text-roadix-navy-deep shadow-soft-xs hover:border-roadix-navy/45 hover:bg-[#E8EFF8] hover:shadow-soft-sm"
                          }`}
                        >
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                              active
                                ? "bg-roadix-red text-white"
                                : "border border-slate-200 bg-white text-roadix-navy shadow-soft-xs"
                            }`}
                          >
                            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                          </span>
                          <span className="flex-1">{meta.label}</span>
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                              active
                                ? "bg-white/20 text-white"
                                : "border-2 border-slate-300 bg-white"
                            }`}
                          >
                            {active ? (
                              <AnimatedCheckmark className="h-3 w-3" strokeWidth={2.6} />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="flex justify-end">
                <div className="w-full sm:w-auto">
                  <ChamferButton
                    type="button"
                    size="lg"
                    variant="navy"
                    label="Continue to Location"
                    onClick={() => goToStep(2)}
                    fullWidth
                  />
                </div>
              </div>
            </motion.div>
          ) : null}

          {step === 2 ? (
            <motion.div
              key="step-2"
              {...stepMotionProps}
              className="space-y-6"
            >
              <section className="space-y-5 rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-7">
                <div className="border-b border-border/70 pb-3.5">
                  <Badge variant="softRed" dot>
                    Step 2 of 3
                  </Badge>
                  <h2 className="mt-2 font-display text-xl font-bold text-roadix-navy-deep sm:text-2xl">
                    Where are you right now?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Use GPS or tap the map, then write your road name so a nearby
                    mechanic can find you easily.
                  </p>
                </div>

                {/* Explicit Location Confirmation Status Bar */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold sm:text-sm ${
                    hasMapPin
                      ? "border-status-success-border bg-status-success-bg text-status-success-ink"
                      : "border-roadix-navy/20 bg-roadix-navy-soft/45 text-roadix-navy"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {hasMapPin ? (
                      <>
                        <AnimatedCheckmark className="h-4 w-4" />
                        <span>
                          Map pin active — tap the map or drag to fine-tune your spot
                        </span>
                      </>
                    ) : (
                      <>
                        <MapPinOff className="h-4 w-4" aria-hidden="true" />
                        <span>Address-only mode — enter your road name below</span>
                      </>
                    )}
                  </span>
                  {hasMapPin && pinnedCoords ? (
                    <span className="font-mono text-xs">
                      {pinnedCoords.latitude.toFixed(4)}, {pinnedCoords.longitude.toFixed(4)}
                    </span>
                  ) : null}
                </div>

                {/* Location Pin Controls */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={locating}
                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-roadix-navy px-5 py-3 text-sm font-semibold text-white shadow-soft-xs transition hover:bg-roadix-navy-deep hover:shadow-soft-sm active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {locating
                        ? "Finding your GPS location..."
                        : "Use My Current GPS Location"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTogglePin}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-roadix-navy/25 bg-surface-subtle px-4 py-2.5 text-sm font-semibold text-roadix-navy shadow-soft-xs transition hover:border-roadix-navy hover:bg-white active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
                  >
                    {hasMapPin ? (
                      <>
                        <MapPinOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Enter Address Only (Skip Pin)</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Drop Map Pin</span>
                      </>
                    )}
                  </button>
                </div>

                {geoNotice ? (
                  <AlertBanner
                    variant={geoNotice.tone === "error" ? "error" : "info"}
                    description={geoNotice.text}
                  />
                ) : null}

                {/* Conditionally mount Leaflet ONLY when Step 2 is visible and map pin mode is active */}
                {pinnedCoords ? (
                  <div className="space-y-2.5">
                    <DynamicDhakaLocationMap
                      latitude={pinnedCoords.latitude}
                      longitude={pinnedCoords.longitude}
                      interactive
                      heightClassName="h-[280px] sm:h-[340px]"
                      onChange={(coords) => {
                        setLatitude(coords.latitude);
                        setLongitude(coords.longitude);
                        lastCoordsRef.current = coords;
                        setGeoNotice(null);
                        toast({
                          title: "Map pin updated",
                          description: "Your new breakdown pin is saved.",
                          variant: "info",
                        });
                      }}
                    />
                    <p className="font-mono text-xs text-slate-600">
                      Pinned coordinates: {pinnedCoords.latitude.toFixed(5)},{" "}
                      {pinnedCoords.longitude.toFixed(5)}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-roadix-navy/25 bg-surface-subtle p-4 text-sm text-slate-700">
                    Map pin is turned off. Your mechanic will use the road name
                    and landmark you write below.
                  </div>
                )}

                <div className="space-y-4 border-t border-border/70 pt-5">
                  <Input
                    id="location-description"
                    label="Road or Street Name *"
                    placeholder="e.g., Gulshan Avenue near Circle 2, heading south"
                    value={locationDescription}
                    onChange={(e) => {
                      setLocationDescription(e.target.value);
                      if (locationError) setLocationError(undefined);
                    }}
                    error={locationError}
                    hint="Include the road name and direction so your mechanic knows which side you are on."
                    required
                  />

                  <Input
                    id="landmark-notes"
                    label="Nearby Landmark (Optional)"
                    placeholder="e.g., Opposite Pink City Mall or near police box"
                    value={landmarkNotes}
                    onChange={(e) => {
                      setLandmarkNotes(e.target.value);
                      if (landmarkError) setLandmarkError(undefined);
                    }}
                    error={landmarkError}
                  />
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => goToStep(1)}
                  className="min-h-12 w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>

                <div className="w-full sm:w-auto">
                  <ChamferButton
                    type="button"
                    size="lg"
                    variant="navy"
                    label="Next: Review & Send"
                    onClick={handleStep2Next}
                    fullWidth
                  />
                </div>
              </div>
            </motion.div>
          ) : null}

          {step === 3 ? (
            <motion.div
              key="step-3"
              {...stepMotionProps}
              className="space-y-6"
            >
              <section className="space-y-5 rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-7">
                <div className="border-b border-border/70 pb-3.5">
                  <Badge variant="softRed" dot>
                    Step 3 of 3
                  </Badge>
                  <h2 className="mt-2 font-display text-xl font-bold text-roadix-navy-deep sm:text-2xl">
                    Extra details &amp; confirm
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Add notes or photos if helpful, then check your summary and
                    send your request.
                  </p>
                </div>

                <Textarea
                  id="issue-notes"
                  label="Describe what happened (Optional)"
                  rows={3}
                  placeholder="e.g., Engine clicked once and won't turn over. Car is parked safely on the shoulder."
                  value={issueNotes}
                  onChange={(e) => {
                    const nextValue = e.target.value;
                    setIssueNotes(nextValue);
                    if (nextValue.trim().length > 1000) {
                      setIssueNotesError(
                        "Issue notes must be 1000 characters or fewer.",
                      );
                    } else if (issueNotesError) {
                      setIssueNotesError(undefined);
                    }
                  }}
                  error={issueNotesError}
                />

                <div className="border-t border-border/70 pt-5">
                  <ImageUploadField
                    id="sos-photos"
                    label="Add photos if helpful (Optional, up to 3)"
                    hint="Clear photos of the tire, warning light, or engine bay help the mechanic bring the right tools (JPG, PNG, or WebP up to 5 MB)."
                    folder="roadix/requests"
                    maxFiles={3}
                    value={photos}
                    onChange={setPhotos}
                    onUploadingChange={setIsUploadingPhoto}
                  />
                </div>
              </section>

              {/* Review Before Sending Card */}
              <section
                aria-label="Review before sending"
                className="space-y-4 rounded-2xl border border-roadix-navy/20 bg-white p-5 shadow-soft-sm sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3.5">
                  <h3 className="font-display text-lg font-bold text-roadix-navy-deep">
                    Review Before Sending
                  </h3>
                  <Badge variant="softNavy" dot>
                    Pay cash after repair
                  </Badge>
                </div>

                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-border/80 bg-surface-subtle p-3.5">
                    <dt className="text-xs font-semibold text-slate-600">
                      Problem
                    </dt>
                    <dd className="mt-0.5 font-semibold text-roadix-navy-deep">
                      {selectedCategoryMeta.label}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-surface-subtle p-3.5">
                    <dt className="text-xs font-semibold text-slate-600">
                      Vehicle
                    </dt>
                    <dd className="mt-0.5 font-semibold text-roadix-navy-deep">
                      {selectedVehicleLabel}
                      {selectedSavedVehicle
                        ? ` · ${selectedSavedVehicle.make} ${selectedSavedVehicle.model} (${selectedSavedVehicle.licensePlate})`
                        : ""}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-surface-subtle p-3.5 sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-600">
                      Road Address &amp; Map Pin
                    </dt>
                    <dd className="mt-0.5 font-semibold text-roadix-navy-deep">
                      {locationDescription.trim()}
                    </dd>
                    {landmarkNotes.trim() ? (
                      <dd className="mt-1 text-sm text-slate-600">
                        Landmark: {landmarkNotes.trim()}
                      </dd>
                    ) : null}
                    <dd className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-roadix-navy">
                      {hasMapPin ? (
                        <>
                          <MapPin className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
                          <span>Map pin set</span>
                        </>
                      ) : (
                        <>
                          <MapPinOff className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                          <span>Address only</span>
                        </>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-xl border border-roadix-navy/15 bg-roadix-navy-soft/45 p-4 text-sm text-roadix-navy">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="mt-0.5 h-5 w-5 shrink-0 text-roadix-red"
                      aria-hidden="true"
                    />
                    <div className="space-y-2">
                      <p className="leading-relaxed">
                        <strong>Free to request</strong> — what happens next:
                      </p>
                      <ol className="grid gap-1.5 text-xs font-medium text-roadix-navy-deep sm:grid-cols-3 sm:gap-3">
                        <li>1. Your live tracker opens right away</li>
                        <li>2. A nearby verified mechanic accepts</li>
                        <li>3. You approve the BDT price first</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {submitError ? (
                  <AlertBanner variant="error" description={submitError} />
                ) : null}
              </section>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => goToStep(2)}
                  disabled={submitting}
                  className="min-h-12 w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>

                <div className="w-full sm:w-auto">
                  <ChamferButton
                    type="submit"
                    size="lg"
                    variant="emergency"
                    loading={submitting}
                    label={
                      isUploadingPhoto
                        ? "Uploading photo..."
                        : submitting
                          ? "Sending your request..."
                          : "Send Help Request Now"
                    }
                    disabled={submitting || isUploadingPhoto}
                    fullWidth
                  />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </form>
    </div>
  );
}
