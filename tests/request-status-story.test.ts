import { describe, expect, it } from "vitest";
import {
  getMilestoneIndex,
  getQuoteStatusMeta,
  getStatusHeroStory,
  isActiveRequestStatus,
  isTerminalAlertStatus,
  PROGRESS_MILESTONES,
} from "@/features/requests/request-status-story";
import { REQUEST_STATUSES, type RequestStatus } from "@/shared/constants/roadix";
import type { DiagnosticQuoteDto, RequestDetail } from "@/shared/types/requests";

const HUD_JARGON = ["//", "SVC-", "ACCESS RESTRICTED", "ATOMIC"] as const;

function makeRequest(
  status: RequestStatus,
  overrides: Partial<RequestDetail> = {},
): RequestDetail {
  return {
    id: "550e8400-e29b-41d4-a716-446655440000",
    status,
    categoryId: "battery_electrical",
    categoryLabel: "Battery & Electrical",
    categoryDescription: "Jump-start and battery diagnostics.",
    vehicleType: "passenger_car",
    locationDescription: "Gulshan Circle 2, Dhaka",
    landmarkNotes: null,
    issueNotes: null,
    latitude: 23.794,
    longitude: 90.414,
    cancellationReason: null,
    createdAt: "2026-12-18T12:00:00.000Z",
    updatedAt: "2026-12-18T12:05:00.000Z",
    completedAt: null,
    cancelledAt: null,
    motorist: {
      id: "user_motorist_1",
      name: "Farhana Rahman",
      email: "farhana@roadix.bd",
      phone: "01711000001",
    },
    vehicle: null,
    assignedMechanic: {
      id: "user_mech_1",
      name: "Karim Mia",
      phone: "01811000002",
      workshopName: "Gulshan Auto Care",
      serviceArea: "Gulshan & Banani",
    },
    photos: [],
    quotes: [
      {
        id: "quote_1",
        version: 1,
        status: "active",
        currency: "BDT",
        laborTotal: "800",
        partsTotal: "400",
        serviceFee: "100",
        totalAmount: "1300",
        mechanicNotes: "Jump-start and terminal cleaning",
        revisionNote: null,
        approvedAt: null,
        createdAt: "2026-12-18T12:10:00.000Z",
        lineItems: [],
      },
    ],
    settlement: null,
    review: null,
    ...overrides,
  };
}

function assertNoHudJargon(text: string): void {
  const upper = text.toUpperCase();
  for (const token of HUD_JARGON) {
    expect(upper).not.toContain(token.toUpperCase());
  }
}

describe("Request status story & human progress helpers", () => {
  it.each(REQUEST_STATUSES)(
    "produces plain-English story copy without HUD jargon for status '%s'",
    (status) => {
      const story = getStatusHeroStory(makeRequest(status));
      expect(story.badgeLabel.trim().length).toBeGreaterThan(0);
      expect(story.headline.trim().length).toBeGreaterThan(0);
      expect(story.whatIsHappening.trim().length).toBeGreaterThan(0);
      expect(story.whatHappensNext.trim().length).toBeGreaterThan(0);

      assertNoHudJargon(story.badgeLabel);
      assertNoHudJargon(story.headline);
      assertNoHudJargon(story.whatIsHappening);
      assertNoHudJargon(story.whatHappensNext);
    },
  );

  it("highlights formatted BDT quote and paid settlement totals on relevant states", () => {
    const quoted = getStatusHeroStory(makeRequest("quote_pending"));
    expect(quoted.highlightedPrice).toBe("৳1,300");

    const completedPaid = getStatusHeroStory(
      makeRequest("completed", {
        settlement: {
          id: "settle_1",
          method: "cash",
          status: "paid",
          amount: "1300",
          currency: "BDT",
          paidAt: "2026-12-18T13:00:00.000Z",
        },
      }),
    );
    expect(completedPaid.highlightedPrice).toBe("৳1,300");
    expect(completedPaid.whatHappensNext).toContain("paid");
  });

  it("classifies active vs terminal and terminal-alert statuses accurately for polling", () => {
    const terminalStatuses: RequestStatus[] = [
      "completed",
      "cancelled",
      "escalated_towing",
    ];

    for (const status of REQUEST_STATUSES) {
      const isTerminal = terminalStatuses.includes(status);
      expect(isActiveRequestStatus(status)).toBe(!isTerminal);
      expect(isTerminalAlertStatus(status)).toBe(
        status === "cancelled" || status === "escalated_towing",
      );
    }
  });

  it("maps the 9 normal pipeline statuses across the 5 human milestones", () => {
    expect(PROGRESS_MILESTONES.map((m) => m.step)).toEqual([1, 2, 3, 4, 5]);

    const expectedMilestones: Array<[RequestStatus, number]> = [
      ["requested", 0],
      ["assigned", 1],
      ["en_route", 1],
      ["arrived", 1],
      ["diagnosing", 2],
      ["quote_pending", 2],
      ["quote_approved", 3],
      ["servicing", 3],
      ["completed", 4],
      ["cancelled", -1],
      ["escalated_towing", -1],
    ];

    for (const [status, expectedIndex] of expectedMilestones) {
      expect(getMilestoneIndex(status)).toBe(expectedIndex);
    }
  });

  it.each<DiagnosticQuoteDto["status"]>([
    "active",
    "approved",
    "revision_requested",
    "superseded",
  ])("returns clear human metadata for quote status '%s'", (quoteStatus) => {
    const meta = getQuoteStatusMeta(quoteStatus);
    expect(meta.label.trim().length).toBeGreaterThan(0);
    expect(meta.note.trim().length).toBeGreaterThan(0);
    expect(["navy", "softNavy", "muted", "softRed"]).toContain(meta.badgeVariant);
    assertNoHudJargon(meta.label);
    assertNoHudJargon(meta.note);
  });
});
