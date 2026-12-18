"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import {
  AnimatedCheckmark,
  MapSkeletonHandoff,
  OdometerText,
} from "@/components/motion/MicroInteractions";
import { StatusPulse } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { AlertBanner, EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import {
  getMilestoneIndex,
  getQuoteLineTypeLabel,
  getQuoteStatusMeta,
  getStatusHeroStory,
  isActiveRequestStatus,
  isTerminalAlertStatus,
  PROGRESS_MILESTONES,
  formatSettlementMethod,
  formatSettlementStatus,
  type ProgressMilestone,
} from "@/features/requests/request-status-story";
import { apiFetch } from "@/lib/api-client";
import { formatBdt, VEHICLE_TYPES } from "@/shared/constants/roadix";
import type { RequestDetail } from "@/shared/types/requests";

const POLL_INTERVAL_MS = 20_000;
const VISIBILITY_REFETCH_GAP_MS = 10_000;

const MILESTONE_ICONS: Record<ProgressMilestone["key"], typeof Search> = {
  sent: Search,
  on_the_way: Truck,
  inspection_quote: FileText,
  repair: Wrench,
  completed: CheckCircle2,
};

const DynamicDhakaLocationMap = dynamic(
  () =>
    import("@/features/sos/DhakaLocationMap").then(
      (mod) => mod.DhakaLocationMap,
    ),
  {
    ssr: false,
    loading: () => (
      <MapSkeletonHandoff
        label="Loading map location..."
        heightClassName="h-[260px]"
      />
    ),
  },
);

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatTimeOnly(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-BD", {
      timeStyle: "short",
      timeZone: "Asia/Dhaka",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException
      ? error.name === "AbortError"
      : error instanceof Error && error.name === "AbortError"
  );
}

export interface RequestTrackerClientProps {
  initialRequest: RequestDetail;
}

export function RequestTrackerClient({
  initialRequest,
}: RequestTrackerClientProps) {
  const { toast } = useToast();
  const [request, setRequest] = useState<RequestDetail>(initialRequest);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const isMountedRef = useRef(true);
  const activeControllerRef = useRef<AbortController | null>(null);
  const lastCheckedMsRef = useRef<number>(0);
  const latestStatusRef = useRef<RequestDetail["status"]>(initialRequest.status);

  useEffect(() => {
    latestStatusRef.current = request.status;
  }, [request.status]);

  const isActive = isActiveRequestStatus(request.status);
  const isTerminalAlert = isTerminalAlertStatus(request.status);
  const activeMilestoneIndex = getMilestoneIndex(request.status);
  const heroStory = getStatusHeroStory(request);
  const latestQuote = request.quotes[0] ?? null;
  const shortRef = `RDX-${request.id.slice(0, 8).toUpperCase()}`;
  const vehicleLabel =
    VEHICLE_TYPES.find((v) => v.id === request.vehicleType)?.label ??
    request.vehicleType;

  const fetchLatestRequest = useCallback(
    async (mode: "manual" | "poll") => {
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
      }
      const controller = new AbortController();
      activeControllerRef.current = controller;

      if (mode === "manual") {
        setRefreshing(true);
      }
      setRefreshError(null);

      try {
        const res = await apiFetch<{ request: RequestDetail }>(
          `/api/v1/requests/${request.id}`,
          { signal: controller.signal },
        );

        if (!isMountedRef.current || controller.signal.aborted) {
          return;
        }

        const previousStatus = latestStatusRef.current;
        setRequest(res.request);
        const nowIso = new Date().toISOString();
        lastCheckedMsRef.current = Date.now();
        setLastCheckedAt(nowIso);

        if (mode === "manual") {
          const nextStory = getStatusHeroStory(res.request);
          if (res.request.status !== previousStatus) {
            toast({
              title: "Status updated",
              description: nextStory.badgeLabel,
              variant: "success",
            });
          } else {
            toast({
              title: "Status is up to date",
              description: `Current stage: ${nextStory.badgeLabel}`,
              variant: "info",
            });
          }
        }
      } catch (error) {
        if (
          !isMountedRef.current ||
          controller.signal.aborted ||
          isAbortError(error)
        ) {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : "Could not check for updates right now. Please try again.";
        setRefreshError(message);
        if (mode === "manual") {
          toast({
            title: "Could not check for updates",
            description: message,
            variant: "error",
          });
        }
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
        if (isMountedRef.current && mode === "manual") {
          setRefreshing(false);
        }
      }
    },
    [request.id, toast],
  );

  useEffect(() => {
    isMountedRef.current = true;
    lastCheckedMsRef.current = Date.now();

    return () => {
      isMountedRef.current = false;
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (document.hidden) {
        return;
      }
      void fetchLatestRequest("poll");
    }, POLL_INTERVAL_MS);

    function handleVisibilityChange() {
      if (document.hidden) {
        return;
      }
      if (Date.now() - lastCheckedMsRef.current >= VISIBILITY_REFETCH_GAP_MS) {
        void fetchLatestRequest("poll");
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      activeControllerRef.current?.abort();
    };
  }, [fetchLatestRequest, isActive]);

  const mechanicPhone = request.assignedMechanic?.phone ?? null;
  const quoteMeta = latestQuote ? getQuoteStatusMeta(latestQuote.status) : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
      {/* Instant Human-Readable Status Hero */}
      <section
        aria-label="Current request status"
        className="relative overflow-hidden rounded-3xl border border-roadix-navy-mid/60 bg-roadix-navy-deep p-5 text-white shadow-soft-lg sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-roadix-red/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={heroStory.badgeVariant}>
              {heroStory.badgeLabel}
            </Badge>
            <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-medium text-blue-100">
              Ref {shortRef}
            </span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-blue-100">
            {isActive ? (
              <>
                <StatusPulse tone={heroStory.pulseTone} size="sm" />
                Checking automatically every 20s
              </>
            ) : (
              "Final status"
            )}
          </span>
        </div>

        <div className="relative z-10 mt-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {heroStory.headline}
            </h1>
            {heroStory.highlightedPrice ? (
              <div className="rounded-2xl border border-white/20 bg-roadix-navy px-4 py-2.5 shadow-soft-sm">
                <p className="text-xs font-medium text-blue-100">
                  {request.status === "completed"
                    ? "Total Amount"
                    : "Estimated Total"}
                </p>
                <p className="font-mono text-xl font-bold text-white">
                  <OdometerText value={heroStory.highlightedPrice} />
                </p>
              </div>
            ) : null}
          </div>

          <p className="max-w-3xl text-base leading-relaxed text-slate-100">
            {heroStory.whatIsHappening}
          </p>

          <div className="rounded-2xl border border-blue-200/20 bg-roadix-navy-mid/90 px-4 py-3.5 sm:px-5">
            <p className="text-xs font-semibold tracking-wide text-blue-100 uppercase">
              What happens next
            </p>
            <p className="mt-1 text-sm leading-relaxed text-white">
              {heroStory.whatHappensNext}
            </p>
          </div>
        </div>

        {/* Hero Action Bar (>= 44px touch targets) */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void fetchLatestRequest("manual")}
            disabled={refreshing}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 font-sans text-sm font-semibold text-roadix-navy-deep shadow-soft-xs transition hover:bg-blue-50 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-65"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {refreshing ? "Checking..." : "Check for Updates"}
          </button>

          {mechanicPhone ? (
            <a
              href={`tel:${mechanicPhone}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-roadix-red px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-soft-xs transition hover:bg-roadix-red-dark hover:shadow-red-cta active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Mechanic
            </a>
          ) : null}

          <ChamferButton
            href="/sos"
            label="New Help Request"
            variant={mechanicPhone ? "outline-light" : "emergency"}
          />
        </div>

        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Requested {formatDateTime(request.createdAt)}
          </span>
          <span className="font-mono">
            Last checked {formatTimeOnly(lastCheckedAt ?? request.updatedAt)}
          </span>
        </div>

        {refreshError ? (
          <AlertBanner
            variant="error"
            description={refreshError}
            className="relative z-10 mt-4"
          />
        ) : null}
      </section>

      {/* Terminal Alert Banner OR 5-Step Progress Story */}
      {isTerminalAlert ? (
        <section
          role="status"
          aria-label="Request alert"
          className="rounded-2xl border border-roadix-red/35 bg-roadix-red-soft p-5 text-roadix-red-dark shadow-soft-sm sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-roadix-red shadow-soft-xs">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-roadix-red-dark">
                  {request.status === "cancelled"
                    ? "This help request was cancelled"
                    : "Switched to flatbed towing"}
                </h2>
                <p className="text-sm leading-relaxed text-slate-800">
                  {request.cancellationReason
                    ? request.cancellationReason
                    : request.status === "cancelled"
                      ? "No mechanic is currently dispatched to this request."
                      : "Your vehicle needs flatbed towing instead of on-the-spot roadside repair."}
                </p>
              </div>
            </div>

            <ChamferButton
              href="/sos"
              label="Start New Request"
              variant="emergency"
            />
          </div>
        </section>
      ) : (
        <section
          aria-label="Rescue progress"
          className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-roadix-navy-deep">
                Your Rescue Progress
              </h2>
              <p className="text-xs text-slate-600">
                Real-time milestone updates from your verified workshop
              </p>
            </div>
            <Badge variant="softNavy" dot>
              Step {activeMilestoneIndex >= 0 ? activeMilestoneIndex + 1 : 1} of{" "}
              {PROGRESS_MILESTONES.length}
            </Badge>
          </div>

          <div className="relative">
            {/* Connected progress rail on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-7 right-10 left-10 hidden h-0.5 bg-border lg:block"
            >
              <div
                className="h-full rounded-full bg-roadix-navy transition-all duration-300"
                style={{
                  width: `${
                    Math.max(0, activeMilestoneIndex) /
                    (PROGRESS_MILESTONES.length - 1) *
                    100
                  }%`,
                }}
              />
            </div>

            <ol className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {PROGRESS_MILESTONES.map((milestone, index) => {
                const isCompleted =
                  activeMilestoneIndex > index ||
                  (request.status === "completed" &&
                    index === PROGRESS_MILESTONES.length - 1);
                const isCurrent =
                  activeMilestoneIndex === index &&
                  request.status !== "completed";
                const MilestoneIcon = MILESTONE_ICONS[milestone.key];

                return (
                  <li
                    key={milestone.key}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 ${
                      isCurrent
                        ? "border-roadix-navy bg-roadix-navy text-white shadow-soft-md"
                        : isCompleted
                          ? "border-roadix-navy/25 bg-roadix-navy-soft/40 text-roadix-navy-deep"
                          : "border-border/80 bg-surface-subtle/75 text-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isCurrent
                            ? "bg-roadix-red text-white shadow-soft-xs"
                            : isCompleted
                              ? "bg-roadix-navy text-white"
                              : "border border-border bg-white text-slate-500"
                        }`}
                      >
                        <MilestoneIcon className="h-4 w-4" aria-hidden="true" />
                      </span>

                      {isCompleted ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-status-success-bg text-status-success-ink">
                          <AnimatedCheckmark className="h-3.5 w-3.5" />
                        </span>
                      ) : isCurrent ? (
                        <StatusPulse tone="red" size="md" />
                      ) : (
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          {milestone.step}/5
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      <p
                        className={`font-sans text-sm font-bold leading-snug ${
                          isCurrent
                            ? "text-white"
                            : isCompleted
                              ? "text-roadix-navy-deep"
                              : "text-slate-700"
                        }`}
                      >
                        {milestone.label}
                      </p>
                      <p
                        className={`mt-1 text-xs leading-snug ${
                          isCurrent ? "text-blue-100" : "text-slate-600"
                        }`}
                      >
                        {milestone.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* At-a-Glance Cards Below the Hero */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Primary Left Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Assigned Mechanic Card */}
          <section className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-roadix-navy-deep">
                  Assigned Mechanic
                </h2>
                <p className="text-sm text-slate-600">
                  Verified workshop handling your roadside request
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-roadix-navy-soft text-roadix-navy">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            {request.assignedMechanic ? (
              <div className="mt-4 space-y-4">
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                    <dt className="text-xs font-semibold text-slate-600 uppercase">
                      Workshop
                    </dt>
                    <dd className="mt-1 text-base font-bold text-roadix-navy-deep">
                      {request.assignedMechanic.workshopName ??
                        "ROADIX Verified Workshop"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                    <dt className="text-xs font-semibold text-slate-600 uppercase">
                      Mechanic Name
                    </dt>
                    <dd className="mt-1 text-base font-semibold text-roadix-navy-deep">
                      {request.assignedMechanic.name}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                    <dt className="text-xs font-semibold text-slate-600 uppercase">
                      Service Area
                    </dt>
                    <dd className="mt-1 text-sm text-slate-800">
                      {request.assignedMechanic.serviceArea ??
                        "Area not specified"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                    <dt className="text-xs font-semibold text-slate-600 uppercase">
                      Phone Contact
                    </dt>
                    <dd className="mt-1.5">
                      {request.assignedMechanic.phone ? (
                        <a
                          href={`tel:${request.assignedMechanic.phone}`}
                          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-roadix-navy px-4 py-2 font-sans text-sm font-semibold text-white shadow-soft-xs transition hover:bg-roadix-red active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
                        >
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          Call {request.assignedMechanic.phone}
                        </a>
                      ) : (
                        <span className="text-sm text-slate-700">
                          Phone number not shared
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <EmptyState
                tone="navy"
                className="mt-4"
                icon={<Search className="h-5 w-5" aria-hidden="true" />}
                title="Waiting for a nearby workshop to accept"
                description="Verified mechanics near your spot can see your request. As soon as one accepts, their workshop name, service area, and phone number will appear here."
              />
            )}
          </section>

          {/* Price Quote Card */}
          <section className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-roadix-navy-deep">
                  Price Quote
                </h2>
                <p className="text-sm text-slate-600">
                  {latestQuote
                    ? `Estimate #${latestQuote.version} · Itemized cost in BDT`
                    : "You see and approve the exact price before repair work begins"}
                </p>
              </div>
              {latestQuote && quoteMeta ? (
                <Badge dot variant={quoteMeta.badgeVariant}>
                  {quoteMeta.label}
                </Badge>
              ) : null}
            </div>

            {latestQuote && quoteMeta ? (
              <div className="mt-4 space-y-4">
                <div className="overflow-x-auto rounded-xl border border-border/80">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-surface-subtle text-xs font-semibold text-slate-700 uppercase">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Item
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Category
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70 bg-white">
                      {latestQuote.lineItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 font-medium text-roadix-navy-deep">
                            {item.description}
                            {item.quantity > 1 ? (
                              <span className="ml-1.5 font-mono text-xs text-slate-600">
                                ×{item.quantity}
                              </span>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {getQuoteLineTypeLabel(item.itemType)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold text-roadix-navy-deep">
                            {formatBdt(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Category Subtotals & Grand Total */}
                <div className="space-y-2 rounded-xl border border-border/80 bg-surface-subtle p-4 text-sm">
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Labor</span>
                    <span className="font-mono font-medium text-roadix-navy-deep">
                      {formatBdt(latestQuote.laborTotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Parts</span>
                    <span className="font-mono font-medium text-roadix-navy-deep">
                      {formatBdt(latestQuote.partsTotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Service Fee</span>
                    <span className="font-mono font-medium text-roadix-navy-deep">
                      {formatBdt(latestQuote.serviceFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/80 pt-2.5">
                    <span className="font-sans text-base font-bold text-roadix-navy-deep">
                      Total
                    </span>
                    <span className="font-mono text-xl font-bold text-roadix-navy-deep">
                      <OdometerText value={formatBdt(latestQuote.totalAmount)} />
                    </span>
                  </div>
                </div>

                {latestQuote.mechanicNotes ? (
                  <div className="rounded-xl border border-border/80 border-l-4 border-l-roadix-navy bg-surface-subtle px-4 py-3 text-sm text-slate-800">
                    <p className="text-xs font-semibold text-slate-600 uppercase">
                      Mechanic note
                    </p>
                    <p className="mt-1">{latestQuote.mechanicNotes}</p>
                  </div>
                ) : null}

                {latestQuote.revisionNote ? (
                  <div className="rounded-xl border border-roadix-red/30 border-l-4 border-l-roadix-red bg-roadix-red-soft px-4 py-3 text-sm text-roadix-red-dark">
                    <p className="text-xs font-semibold uppercase">
                      Revision note
                    </p>
                    <p className="mt-1">{latestQuote.revisionNote}</p>
                  </div>
                ) : null}

                <AlertBanner
                  variant="info"
                  icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                  description={quoteMeta.note}
                />
              </div>
            ) : (
              <EmptyState
                tone="neutral"
                className="mt-4"
                icon={<ShieldCheck className="h-5 w-5 text-roadix-red" aria-hidden="true" />}
                title="No price quote yet"
                description="Your mechanic will inspect your vehicle first and send an itemized BDT price before starting any repair work."
              />
            )}
          </section>

          {/* Problem, Vehicle, Photos & Payment / Review Card */}
          <section className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-roadix-navy-deep">
                  Problem, Vehicle &amp; Payment
                </h2>
                <p className="text-sm text-slate-600">
                  Details shared with your mechanic
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-roadix-navy-soft text-roadix-navy">
                <Car className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Problem Type
                </dt>
                <dd className="mt-1 font-semibold text-roadix-navy-deep">
                  {request.categoryLabel}
                </dd>
                <dd className="mt-0.5 text-xs text-slate-600">
                  {request.categoryDescription}
                </dd>
              </div>

              <div className="rounded-xl border border-border/70 bg-surface-subtle/60 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Vehicle
                </dt>
                <dd className="mt-1 font-semibold text-roadix-navy-deep">
                  {vehicleLabel}
                </dd>
                {request.vehicle ? (
                  <dd className="mt-0.5 text-sm text-slate-700">
                    {request.vehicle.make} {request.vehicle.model}
                    {request.vehicle.year ? ` (${request.vehicle.year})` : ""} ·{" "}
                    <span className="font-mono font-semibold">
                      {request.vehicle.licensePlate}
                    </span>
                    {request.vehicle.color ? ` · ${request.vehicle.color}` : ""}
                  </dd>
                ) : null}
              </div>

              {request.issueNotes ? (
                <div className="sm:col-span-2">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Your Notes
                  </dt>
                  <dd className="mt-1.5 rounded-xl border border-border/80 border-l-4 border-l-roadix-navy/40 bg-surface-subtle px-4 py-3 text-sm leading-relaxed text-roadix-navy-deep">
                    {request.issueNotes}
                  </dd>
                </div>
              ) : null}
            </dl>

            {request.photos.length > 0 ? (
              <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4">
                <p className="text-xs font-semibold text-slate-700 uppercase">
                  Uploaded Photos ({request.photos.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {request.photos.map((photo, index) => (
                    <a
                      key={photo.id}
                      href={photo.secureUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View uploaded photo ${index + 1} in full size`}
                      className="relative block min-h-11 aspect-4/3 overflow-hidden rounded-xl border border-border/80 bg-muted shadow-soft-xs transition hover:border-roadix-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-red"
                    >
                      <Image
                        src={photo.secureUrl}
                        alt={`Vehicle problem photo ${index + 1}`}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        className="object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Payment & Settlement */}
            <div className="mt-5 border-t border-border/70 pt-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-roadix-navy">
                  <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-roadix-navy-deep">Payment</p>
                  {request.settlement ? (
                    <div className="space-y-1 text-slate-700">
                      <p>
                        {formatSettlementMethod(request.settlement.method)} ·{" "}
                        <span className="font-semibold text-roadix-navy-deep">
                          {formatSettlementStatus(request.settlement.status)}
                        </span>{" "}
                        ·{" "}
                        <span className="font-mono font-semibold text-roadix-navy-deep">
                          {formatBdt(request.settlement.amount)}
                        </span>
                      </p>
                      {request.settlement.paidAt ? (
                        <p className="text-xs text-slate-600">
                          Paid on {formatDateTime(request.settlement.paidAt)}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="text-slate-700">
                      Pay cash when service is complete.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Read-Only Review Display when present */}
            {request.review ? (
              <div className="mt-5 border-t border-border/70 pt-4">
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  Your Rating &amp; Review
                </p>
                <div className="mt-2 rounded-xl border border-border/80 bg-surface-subtle p-4">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`Rated ${request.review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((starNumber) => (
                      <Star
                        key={starNumber}
                        className={`h-4 w-4 ${
                          starNumber <= request.review!.rating
                            ? "fill-roadix-red text-roadix-red"
                            : "text-slate-300"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="ml-2 font-mono text-xs font-semibold text-roadix-navy-deep">
                      {request.review.rating}/5
                    </span>
                  </div>
                  {request.review.comment ? (
                    <p className="mt-2 text-sm text-slate-800">
                      {request.review.comment}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-xs text-slate-600">
                    Submitted {formatDateTime(request.review.createdAt)}
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Secondary Right Column */}
        <aside className="space-y-6 lg:col-span-5">
          {/* Your Location & Map Card */}
          <section className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-roadix-navy-deep">
                  Your Location &amp; Map
                </h2>
                <p className="text-sm text-slate-600">
                  Where the mechanic will meet you
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-roadix-red-soft text-roadix-red">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Road or Street Address
                </dt>
                <dd className="mt-1 font-medium text-roadix-navy-deep">
                  {request.locationDescription}
                </dd>
              </div>
              {request.landmarkNotes ? (
                <div>
                  <dt className="text-xs font-semibold text-slate-600 uppercase">
                    Nearby Landmark
                  </dt>
                  <dd className="mt-1 text-slate-800">
                    {request.landmarkNotes}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-4">
              {request.latitude !== null && request.longitude !== null ? (
                <div className="space-y-2">
                  <DynamicDhakaLocationMap
                    latitude={request.latitude}
                    longitude={request.longitude}
                    interactive={false}
                    heightClassName="h-[260px]"
                  />
                  <p className="font-mono text-xs text-slate-600">
                    Pinned coordinates: {request.latitude.toFixed(6)},{" "}
                    {request.longitude.toFixed(6)}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle p-4 text-sm text-slate-700">
                  Using your written road address and landmark notes.
                </div>
              )}
            </div>
          </section>

          {/* Driver Contact Card */}
          <section className="rounded-2xl border border-border/80 bg-white p-5 shadow-soft-sm sm:p-6">
            <h2 className="font-display text-base font-bold text-roadix-navy-deep">
              Your Contact Details
            </h2>
            <div className="mt-3 space-y-1 text-sm text-slate-700">
              <p className="font-semibold text-roadix-navy-deep">
                {request.motorist.name}
              </p>
              <p>{request.motorist.email}</p>
              {request.motorist.phone ? (
                <p className="font-mono text-roadix-navy">
                  {request.motorist.phone}
                </p>
              ) : null}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
