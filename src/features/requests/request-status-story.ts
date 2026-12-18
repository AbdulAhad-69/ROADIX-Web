import { formatBdt, type RequestStatus } from "@/shared/constants/roadix";
import type {
  DiagnosticQuoteDto,
  QuoteLineItemDto,
  RequestDetail,
} from "@/shared/types/requests";

export interface ProgressMilestone {
  step: number;
  key: "sent" | "on_the_way" | "inspection_quote" | "repair" | "completed";
  label: string;
  description: string;
  statuses: readonly RequestStatus[];
}

export const PROGRESS_MILESTONES: readonly ProgressMilestone[] = [
  {
    step: 1,
    key: "sent",
    label: "Request Sent",
    description: "Finding a nearby workshop",
    statuses: ["requested"],
  },
  {
    step: 2,
    key: "on_the_way",
    label: "Mechanic On the Way",
    description: "Accepted and heading to you",
    statuses: ["assigned", "en_route", "arrived"],
  },
  {
    step: 3,
    key: "inspection_quote",
    label: "Inspection & Price Quote",
    description: "Checking issue & pricing",
    statuses: ["diagnosing", "quote_pending"],
  },
  {
    step: 4,
    key: "repair",
    label: "Repair In Progress",
    description: "Approved & fixing vehicle",
    statuses: ["quote_approved", "servicing"],
  },
  {
    step: 5,
    key: "completed",
    label: "Completed",
    description: "Ready to drive again",
    statuses: ["completed"],
  },
] as const;

export function isActiveRequestStatus(status: RequestStatus): boolean {
  return (
    status !== "completed" &&
    status !== "cancelled" &&
    status !== "escalated_towing"
  );
}

export function isTerminalAlertStatus(status: RequestStatus): boolean {
  return status === "cancelled" || status === "escalated_towing";
}

export function getMilestoneIndex(status: RequestStatus): number {
  return PROGRESS_MILESTONES.findIndex((milestone) =>
    milestone.statuses.includes(status),
  );
}

export interface StatusHeroStory {
  badgeLabel: string;
  badgeVariant: "navy" | "softNavy" | "red" | "softRed";
  pulseTone: "red" | "navy" | "success" | "warning";
  headline: string;
  whatIsHappening: string;
  whatHappensNext: string;
  highlightedPrice: string | null;
}

export function getStatusHeroStory(request: RequestDetail): StatusHeroStory {
  const mechanicName = request.assignedMechanic?.name ?? "Your mechanic";
  const workshopName =
    request.assignedMechanic?.workshopName ?? "ROADIX Verified Workshop";
  const serviceArea = request.assignedMechanic?.serviceArea;
  const latestQuote = request.quotes[0] ?? null;
  const formattedQuoteTotal = latestQuote
    ? formatBdt(latestQuote.totalAmount)
    : null;

  switch (request.status) {
    case "requested":
      return {
        badgeLabel: "Finding Mechanic",
        badgeVariant: "softRed",
        pulseTone: "red",
        headline: "Looking for a verified mechanic near you",
        whatIsHappening:
          "Your help request is live and waiting for a nearby ROADIX-verified workshop to accept.",
        whatHappensNext:
          "Once a mechanic accepts, their workshop name and phone number will appear right here.",
        highlightedPrice: null,
      };
    case "assigned":
      return {
        badgeLabel: "Mechanic Assigned",
        badgeVariant: "softNavy",
        pulseTone: "navy",
        headline: "A mechanic has accepted your request",
        whatIsHappening: `${workshopName} (${mechanicName}) has taken your job and is getting ready to head out.`,
        whatHappensNext:
          "You can call your mechanic directly below, or stay near your vehicle while they prepare to leave.",
        highlightedPrice: null,
      };
    case "en_route":
      return {
        badgeLabel: "On the Way",
        badgeVariant: "softNavy",
        pulseTone: "navy",
        headline: "Your mechanic is on the way",
        whatIsHappening: `${workshopName} is heading to your pinned spot. ${
          serviceArea
            ? `Workshop service area: ${serviceArea}.`
            : "Service area not listed."
        }`,
        whatHappensNext:
          "Wait in a safe spot near your vehicle. Call your mechanic if you need to give road directions.",
        highlightedPrice: null,
      };
    case "arrived":
      return {
        badgeLabel: "Mechanic Arrived",
        badgeVariant: "softNavy",
        pulseTone: "navy",
        headline: "Your mechanic has arrived",
        whatIsHappening: `Meet ${mechanicName} at your vehicle.`,
        whatHappensNext:
          "They will inspect the problem first and send you an exact BDT price quote before any repair begins.",
        highlightedPrice: null,
      };
    case "diagnosing":
      return {
        badgeLabel: "Inspecting Vehicle",
        badgeVariant: "softNavy",
        pulseTone: "navy",
        headline: "Checking your vehicle",
        whatIsHappening: `${mechanicName} is inspecting the issue to see what parts or labor are needed.`,
        whatHappensNext:
          "Your mechanic will send an itemized BDT price quote shortly so you can review the cost first.",
        highlightedPrice: null,
      };
    case "quote_pending":
      return {
        badgeLabel: "Price Quote Ready",
        badgeVariant: "softRed",
        pulseTone: "warning",
        headline: "Price quote ready for your review",
        whatIsHappening: formattedQuoteTotal
          ? `Your mechanic submitted an itemized estimate of ${formattedQuoteTotal} for this repair.`
          : "Your mechanic submitted an itemized BDT estimate for this repair.",
        whatHappensNext:
          "Review the itemized BDT estimate below. Contact your mechanic or confirm approval through ROADIX support before repair work starts.",
        highlightedPrice: formattedQuoteTotal,
      };
    case "quote_approved":
      return {
        badgeLabel: "Price Approved",
        badgeVariant: "navy",
        pulseTone: "success",
        headline: "Price approved — waiting for repair to start",
        whatIsHappening: formattedQuoteTotal
          ? `The estimate of ${formattedQuoteTotal} is approved.`
          : "Your repair estimate is approved.",
        whatHappensNext:
          "Your mechanic can now begin working on your vehicle.",
        highlightedPrice: formattedQuoteTotal,
      };
    case "servicing":
      return {
        badgeLabel: "Repair In Progress",
        badgeVariant: "navy",
        pulseTone: "navy",
        headline: "Repair in progress",
        whatIsHappening: `${mechanicName} is working on your vehicle now.`,
        whatHappensNext:
          "Once the work is finished, this page will update to Completed so you can settle the payment.",
        highlightedPrice: formattedQuoteTotal,
      };
    case "completed":
      return {
        badgeLabel: "Completed",
        badgeVariant: "navy",
        pulseTone: "success",
        headline: "Rescue complete",
        whatIsHappening:
          "Your vehicle service is finished. Thank you for using ROADIX.",
        whatHappensNext:
          request.settlement?.status === "paid"
            ? "Payment is recorded as paid. You can review your receipt summary below."
            : "Please settle the agreed amount with your mechanic and check your summary below.",
        highlightedPrice: request.settlement
          ? formatBdt(request.settlement.amount)
          : formattedQuoteTotal,
      };
    case "cancelled":
      return {
        badgeLabel: "Cancelled",
        badgeVariant: "red",
        pulseTone: "red",
        headline: "Request cancelled",
        whatIsHappening:
          request.cancellationReason ??
          "This help request was cancelled before repairs were completed.",
        whatHappensNext:
          "If you still need roadside help, you can start a new help request right away.",
        highlightedPrice: null,
      };
    case "escalated_towing":
      return {
        badgeLabel: "Towing Needed",
        badgeVariant: "red",
        pulseTone: "red",
        headline: "Switched to flatbed towing",
        whatIsHappening:
          "Roadside repair is not safe or possible at this spot, so this job has been escalated for towing recovery.",
        whatHappensNext: request.cancellationReason
          ? `Details: ${request.cancellationReason}`
          : "Keep your phone nearby for towing updates or start a new request if directed by support.",
        highlightedPrice: null,
      };
  }
}

export interface QuoteStatusMeta {
  label: string;
  badgeVariant: "navy" | "softNavy" | "muted" | "softRed";
  note: string;
}

export function getQuoteStatusMeta(
  status: DiagnosticQuoteDto["status"],
): QuoteStatusMeta {
  switch (status) {
    case "active":
      return {
        label: "Waiting for Approval",
        badgeVariant: "softRed",
        note: "Review the itemized BDT estimate below. Contact your mechanic or confirm approval through ROADIX support before repair work starts.",
      };
    case "approved":
      return {
        label: "Approved",
        badgeVariant: "navy",
        note: "You approved this price estimate. Repair work is authorized to proceed.",
      };
    case "revision_requested":
      return {
        label: "Revision Requested",
        badgeVariant: "softRed",
        note: "A revision was requested for this quote. Wait for your mechanic to send an updated estimate.",
      };
    case "superseded":
      return {
        label: "Replaced by Newer Quote",
        badgeVariant: "muted",
        note: "This estimate was replaced by a newer quote version.",
      };
  }
}

export function getQuoteLineTypeLabel(
  itemType: QuoteLineItemDto["itemType"],
): string {
  switch (itemType) {
    case "labor":
      return "Labor";
    case "part":
      return "Parts";
    case "fee":
      return "Service Fee";
  }
}

export function formatSettlementMethod(method: string): string {
  switch (method) {
    case "cash":
      return "Cash on completion";
    case "sslcommerz":
      return "SSLCommerz";
    case "aamarpay":
      return "aamarPay";
    default:
      return method;
  }
}

export function formatSettlementStatus(status: string): string {
  switch (status) {
    case "pending":
      return "Payment pending";
    case "paid":
      return "Paid";
    case "failed":
      return "Payment failed";
    case "refunded":
      return "Refunded";
    default:
      return status;
  }
}
