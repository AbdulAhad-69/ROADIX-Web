"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ROADIX_EASE, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
import { apiFetch } from "@/lib/api-client";
import {
  formatBdt,
  REQUEST_STATUS_LABELS,
  VEHICLE_TYPES,
  type RequestStatus,
} from "@/shared/constants/roadix";
import type { RequestDetail } from "@/shared/types/requests";

const DynamicDhakaLocationMap = dynamic(
  () => import("@/features/sos/DhakaLocationMap").then((mod) => mod.DhakaLocationMap),
  {
    ssr: false,
    loading: () => (
      <div className="bg-blueprint-grid flex h-[260px] w-full items-center justify-center border border-roadix-navy/25 bg-surface-subtle">
        <span className="font-mono text-xs tracking-[0.1em] text-roadix-navy/70 uppercase">
          Loading Map Pin...
        </span>
      </div>
    ),
  },
);

const SEQUENTIAL_STEPS: ReadonlyArray<{
  status: RequestStatus;
  shortLabel: string;
}> = [
  { status: "requested", shortLabel: "Requested" },
  { status: "assigned", shortLabel: "Assigned" },
  { status: "en_route", shortLabel: "En Route" },
  { status: "arrived", shortLabel: "Arrived" },
  { status: "diagnosing", shortLabel: "Diagnosing" },
  { status: "quote_pending", shortLabel: "Quote Sent" },
  { status: "quote_approved", shortLabel: "Approved" },
  { status: "servicing", shortLabel: "Servicing" },
  { status: "completed", shortLabel: "Completed" },
];

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface RequestTrackerClientProps {
  initialRequest: RequestDetail;
}

export function RequestTrackerClient({
  initialRequest,
}: RequestTrackerClientProps) {
  const [request, setRequest] = useState<RequestDetail>(initialRequest);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const shortRef = `RDX-${request.id.slice(0, 8).toUpperCase()}`;
  const currentStepIndex = SEQUENTIAL_STEPS.findIndex(
    (s) => s.status === request.status,
  );
  const vehicleLabel =
    VEHICLE_TYPES.find((v) => v.id === request.vehicleType)?.label ??
    request.vehicleType;
  const latestQuote = request.quotes[0] ?? null;

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const res = await apiFetch<{ request: RequestDetail }>(
        `/api/v1/requests/${request.id}`,
      );
      setRequest(res.request);
    } catch (err) {
      setRefreshError(
        err instanceof Error ? err.message : "Could not refresh request status.",
      );
    } finally {
      setRefreshing(false);
    }
  }

  const badgeVariant =
    request.status === "cancelled" || request.status === "escalated_towing"
      ? "red"
      : request.status === "requested" || request.status === "quote_pending"
        ? "softRed"
        : request.status === "completed"
          ? "navy"
          : "softNavy";

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-roadix-red uppercase">
              [ LIVE DISPATCH TRACKER ]
            </span>
            <Badge variant={badgeVariant}>
              {REQUEST_STATUS_LABELS[request.status]}
            </Badge>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.025em] text-roadix-navy-deep sm:text-4xl">
            Request {shortRef}
          </h1>
          <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-roadix-navy" aria-hidden="true" />
            Created {formatDateTime(request.createdAt)} · Last updated{" "}
            {formatDateTime(request.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex h-11 cursor-pointer items-center gap-2 border border-roadix-navy bg-white px-4 font-mono text-xs font-medium tracking-[0.08em] text-roadix-navy uppercase transition hover:bg-roadix-navy hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <GlitchText text={refreshing ? "REFRESHING..." : "REFRESH STATUS"} />
          </button>
          <ChamferButton href="/sos" label="NEW SOS" variant="emergency" />
        </div>
      </div>

      <AnimatePresence>
        {refreshError ? (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: ROADIX_EASE }}
            role="alert"
            className="border border-roadix-red/40 bg-roadix-red-soft px-4 py-3 text-xs font-medium text-roadix-red-dark"
          >
            {refreshError}
          </motion.p>
        ) : null}
      </AnimatePresence>

      {/* Special Terminal / Escalation Banner */}
      <AnimatePresence>
        {request.status === "cancelled" || request.status === "escalated_towing" ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.24, ease: ROADIX_EASE }}
            className="flex items-start gap-3 border border-roadix-red bg-roadix-red-soft p-4 text-roadix-red-dark"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-display font-semibold">
                {REQUEST_STATUS_LABELS[request.status]}
              </p>
              {request.cancellationReason ? (
                <p className="text-xs">{request.cancellationReason}</p>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 9-Stage Sequential Dispatch Stepper */}
      <section className="border border-border bg-surface-subtle p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
            01 {"//"} DISPATCH PIPELINE PROGRESS
          </p>
          <span className="font-mono text-[11px] text-muted-foreground uppercase">
            Stage{" "}
            {currentStepIndex >= 0
              ? `${currentStepIndex + 1} of ${SEQUENTIAL_STEPS.length}`
              : REQUEST_STATUS_LABELS[request.status]}
          </span>
        </div>

        <StaggerGroup
          immediate
          staggerDelay={0.035}
          className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9"
        >
          {SEQUENTIAL_STEPS.map((step, index) => {
            const isCompleted =
              currentStepIndex > index ||
              (request.status === "completed" && index === SEQUENTIAL_STEPS.length - 1);
            const isCurrent =
              currentStepIndex === index && request.status !== "completed";

            return (
              <StaggerItem key={step.status}>
                <div
                  className={`h-full border p-2.5 transition-colors ${
                    isCurrent
                      ? "border-roadix-red bg-roadix-navy text-white"
                      : isCompleted
                        ? "border-roadix-navy/30 bg-white text-roadix-navy-deep"
                        : "border-border bg-white/60 text-muted-foreground"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
                    <span>0{index + 1}</span>
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5 text-roadix-navy" aria-hidden="true" />
                    ) : isCurrent ? (
                      <span
                        className="animate-beacon h-2 w-2 bg-roadix-red"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="font-mono text-[11px] font-semibold leading-tight uppercase">
                    {step.shortLabel}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* Main Content Split */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Details Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Incident Breakdown */}
          <section className="space-y-4 border border-border bg-white p-5 sm:p-6">
            <div className="border-b border-border pb-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                02 {"//"} INCIDENT REPORT
              </p>
              <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                {request.categoryLabel}
              </h2>
              <p className="text-xs text-muted-foreground">
                {request.categoryDescription}
              </p>
            </div>

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[11px] text-muted-foreground uppercase">
                  Vehicle Class
                </dt>
                <dd className="mt-0.5 font-medium text-roadix-navy-deep">
                  {vehicleLabel}
                  {request.vehicle
                    ? ` — ${request.vehicle.make} ${request.vehicle.model} (${request.vehicle.licensePlate})`
                    : ""}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-muted-foreground uppercase">
                  Road / Street Address
                </dt>
                <dd className="mt-0.5 font-medium text-roadix-navy-deep">
                  {request.locationDescription}
                </dd>
              </div>
              {request.landmarkNotes ? (
                <div>
                  <dt className="font-mono text-[11px] text-muted-foreground uppercase">
                    Nearby Landmark
                  </dt>
                  <dd className="mt-0.5 text-roadix-navy-deep">
                    {request.landmarkNotes}
                  </dd>
                </div>
              ) : null}
              {request.issueNotes ? (
                <div className="sm:col-span-2">
                  <dt className="font-mono text-[11px] text-muted-foreground uppercase">
                    Symptom Notes
                  </dt>
                  <dd className="mt-1 border-l-2 border-roadix-navy/30 bg-surface-subtle px-3 py-2 text-roadix-navy-deep">
                    {request.issueNotes}
                  </dd>
                </div>
              ) : null}
            </dl>

            {request.photos.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <p className="font-mono text-[11px] font-medium tracking-[0.1em] text-roadix-navy uppercase">
                  Attached Diagnostic Photos ({request.photos.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {request.photos.map((photo, index) => (
                    <a
                      key={photo.id}
                      href={photo.secureUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="relative aspect-4/3 overflow-hidden border border-roadix-navy/20 bg-muted transition hover:border-roadix-red"
                    >
                      <Image
                        src={photo.secureUrl}
                        alt={`Diagnostic photo ${index + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        className="object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* Assigned Mechanic */}
          <section className="space-y-3 border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                  03 {"//"} ASSIGNED WORKSHOP
                </p>
                <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                  Verified Dispatch Partner
                </h2>
              </div>
              <Wrench className="h-5 w-5 text-roadix-navy" aria-hidden="true" />
            </div>

            {request.assignedMechanic ? (
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    Workshop
                  </p>
                  <p className="font-semibold text-roadix-navy-deep">
                    {request.assignedMechanic.workshopName ?? "ROADIX Verified Partner"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    Technician
                  </p>
                  <p className="font-semibold text-roadix-navy-deep">
                    {request.assignedMechanic.name}
                  </p>
                </div>
                {request.assignedMechanic.phone ? (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-roadix-red" aria-hidden="true" />
                    <span className="font-mono text-xs font-medium text-roadix-navy">
                      {request.assignedMechanic.phone}
                    </span>
                  </div>
                ) : null}
                {request.assignedMechanic.serviceArea ? (
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground uppercase">
                      Service Area
                    </p>
                    <p className="text-roadix-navy-deep">
                      {request.assignedMechanic.serviceArea}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="border border-roadix-navy/20 bg-surface-subtle p-4">
                <p className="font-mono text-xs font-semibold text-roadix-navy uppercase">
                  DISPATCH QUEUE ACTIVE
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Your SOS is queued for nearby verified ROADIX mechanics. Use{" "}
                  <strong>Refresh Status</strong> above to check assignment updates.
                </p>
              </div>
            )}
          </section>

          {/* Diagnostic Quote Section */}
          <section className="space-y-3 border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                  04 {"//"} DIAGNOSTIC QUOTE &amp; APPROVAL GATE
                </p>
                <h2 className="font-display text-lg font-semibold text-roadix-navy-deep">
                  Itemized BDT Estimate
                </h2>
              </div>
              {latestQuote ? (
                <Badge variant={latestQuote.status === "approved" ? "navy" : "softRed"}>
                  v{latestQuote.version} · {latestQuote.status.replace("_", " ")}
                </Badge>
              ) : null}
            </div>

            {latestQuote ? (
              <div className="space-y-3">
                <div className="divide-y divide-border border border-border">
                  {latestQuote.lineItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="mr-2 font-mono text-[10px] font-semibold text-roadix-red uppercase">
                          [{item.itemType}]
                        </span>
                        <span className="font-medium text-roadix-navy-deep">
                          {item.description}
                        </span>
                        <span className="ml-2 font-mono text-muted-foreground">
                          ×{item.quantity}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-roadix-navy-deep">
                        {formatBdt(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between bg-roadix-navy px-4 py-3 text-white">
                  <span className="font-mono text-xs tracking-[0.08em] uppercase">
                    Total Estimate
                  </span>
                  <span className="font-display text-lg font-semibold">
                    {formatBdt(latestQuote.totalAmount)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 border border-roadix-navy/15 bg-surface-subtle p-4 text-xs text-roadix-navy">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-roadix-red"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  No repair begins until your assigned mechanic inspects the vehicle
                  on-site and submits an itemized BDT quote for your approval.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Map & Contact Column */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="relative border border-roadix-navy/25 bg-white p-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-roadix-red"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-px -bottom-px h-3 w-3 border-r-2 border-b-2 border-roadix-red"
            />

            <div className="mb-3 flex items-center justify-between">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-red uppercase">
                [ PINNED COORDINATES ]
              </p>
              <MapPin className="h-4 w-4 text-roadix-navy" aria-hidden="true" />
            </div>

            {request.latitude !== null && request.longitude !== null ? (
              <>
                <DynamicDhakaLocationMap
                  latitude={request.latitude}
                  longitude={request.longitude}
                  interactive={false}
                  heightClassName="h-[260px]"
                />
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 font-mono text-[11px]">
                  <div className="bg-surface-subtle px-2.5 py-1.5">
                    <span className="text-muted-foreground">LAT: </span>
                    <span className="font-semibold text-roadix-navy-deep">
                      {request.latitude.toFixed(6)}
                    </span>
                  </div>
                  <div className="bg-surface-subtle px-2.5 py-1.5">
                    <span className="text-muted-foreground">LNG: </span>
                    <span className="font-semibold text-roadix-navy-deep">
                      {request.longitude.toFixed(6)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-blueprint-grid border border-border bg-surface-subtle p-5 text-xs text-roadix-navy">
                <p className="font-mono font-semibold uppercase">
                  MANUAL ADDRESS MODE
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  No GPS map pin was attached. Dispatchers are using your road
                  address and nearby landmark notes.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 border border-roadix-navy/20 bg-surface-subtle p-5 text-xs">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-roadix-navy uppercase">
              [ MOTORIST CONTACT &amp; SETTLEMENT ]
            </p>
            <div className="space-y-1.5">
              <p className="font-semibold text-roadix-navy-deep">
                {request.motorist.name}
              </p>
              <p className="font-mono text-muted-foreground">
                {request.motorist.email}
              </p>
              {request.motorist.phone ? (
                <p className="font-mono text-roadix-navy">
                  {request.motorist.phone}
                </p>
              ) : null}
            </div>
            <div className="border-t border-border pt-3 text-muted-foreground">
              Settlement method:{" "}
              <strong className="font-mono text-roadix-navy-deep uppercase">
                {request.settlement?.method ?? "CASH ON COMPLETION"}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
