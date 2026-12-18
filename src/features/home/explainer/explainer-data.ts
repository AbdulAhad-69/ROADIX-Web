export type ExplainerStageId =
  | "breakdown"
  | "select-location"
  | "find-mechanic"
  | "mechanic-travels"
  | "assistance-received";

export interface ExplainerStage {
  id: ExplainerStageId;
  stepNumber: number;
  title: string;
  shortTitle: string;
  summary: string;
  previewTag: string;
  statusLabel: string;
  locationLabel: string;
  highlightText: string;
}

export const EXPLAINER_STAGES: readonly [
  ExplainerStage,
  ExplainerStage,
  ExplainerStage,
  ExplainerStage,
  ExplainerStage,
] = [
  {
    id: "breakdown",
    stepNumber: 1,
    title: "Motorist experiences a breakdown",
    shortTitle: "Breakdown on the road",
    summary:
      "Whether your battery dies in Dhaka traffic or a tire goes flat on the highway, pull safely onto the shoulder and open ROADIX.",
    previewTag: "Stage 1 of 5 · Roadside stop",
    statusLabel: "Engine stalled · Pulled over safely",
    locationLabel: "Banani Overpass Shoulder",
    highlightText: "Pull over safely and turn on your hazard lights.",
  },
  {
    id: "select-location",
    stepNumber: 2,
    title: "Selects the problem and shares their location",
    shortTitle: "Pick problem & share spot",
    summary:
      "Tap what went wrong — like a dead battery or flat tire — and drop your exact road pin in seconds with optional landmark notes.",
    previewTag: "Stage 2 of 5 · Spot shared",
    statusLabel: "Dead Battery · Location shared",
    locationLabel: "Banani Road 11, Dhaka",
    highlightText: "Choose the breakdown type and confirm your pin on the map.",
  },
  {
    id: "find-mechanic",
    stepNumber: 3,
    title: "ROADIX finds a nearby mechanic",
    shortTitle: "Find a nearby mechanic",
    summary:
      "ROADIX searches nearby verified workshops and matches your request with an approved mechanic ready to help.",
    previewTag: "Stage 3 of 5 · Mechanic matched",
    statusLabel: "Banani Auto Care · Verified",
    locationLabel: "0.9 km from your spot",
    highlightText: "Matched with a nearby verified workshop in your area.",
  },
  {
    id: "mechanic-travels",
    stepNumber: 4,
    title: "The mechanic accepts and travels to the motorist",
    shortTitle: "Mechanic heads to you",
    summary:
      "Your assigned mechanic accepts the job and drives directly to your pinned location with the right tools for the issue.",
    previewTag: "Stage 4 of 5 · On the way",
    statusLabel: "Accepted · Heading to you",
    locationLabel: "En route to Banani Road 11",
    highlightText: "You know who accepted and can follow each job milestone.",
  },
  {
    id: "assistance-received",
    stepNumber: 5,
    title: "The user receives assistance",
    shortTitle: "Approve quote & repair done",
    summary:
      "Review and approve the clear itemized BDT quote before any repair begins, get back on the road safely, and pay on finish.",
    previewTag: "Stage 5 of 5 · Repair complete",
    statusLabel: "Approved First · ৳1,450",
    locationLabel: "Back on the road · 5.0 ★",
    highlightText: "No surprise fees — repairs start only after you approve.",
  },
] as const;

export const EXPLAINER_PROBLEM_CHIPS = [
  { id: "battery", label: "Dead Battery", selected: true },
  { id: "tire", label: "Flat Tire", selected: false },
  { id: "engine", label: "Engine", selected: false },
  { id: "towing", label: "Towing", selected: false },
] as const;

export const EXPLAINER_NEARBY_WORKSHOPS = [
  { id: "gulshan", name: "Gulshan Garage", distance: "1.6 km", matched: false },
  { id: "banani", name: "Banani Auto Care", distance: "0.9 km", matched: true },
  { id: "mohakhali", name: "Mohakhali Motors", distance: "2.1 km", matched: false },
] as const;

export const EXPLAINER_QUOTE_ITEMS = [
  { type: "Labor", label: "On-site battery & electrical check", amount: "৳600" },
  { type: "Part", label: "Terminal clamp & cable service", amount: "৳750" },
  { type: "Fee", label: "Roadside callout fee", amount: "৳100" },
] as const;
