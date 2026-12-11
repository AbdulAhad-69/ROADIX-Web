export const USER_ROLES = ["motorist", "mechanic", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const VEHICLE_TYPES = [
  { id: "passenger_car", label: "Passenger Car" },
  { id: "motorcycle", label: "Motorcycle" },
  { id: "light_commercial_vehicle", label: "Light Commercial Vehicle" },
] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number]["id"];

export const SERVICE_CATEGORIES = [
  {
    id: "battery_electrical",
    label: "Battery & Electrical",
    description: "Jump-start, dead 12V battery diagnostics, alternator or starter checks.",
    sortOrder: 1,
  },
  {
    id: "puncture",
    label: "Flat Tire / Puncture",
    description: "Spare wheel installation, puncture repair, or valve stem service.",
    sortOrder: 2,
  },
  {
    id: "overheating_engine",
    label: "Engine & Overheating",
    description: "Coolant leak inspection, overheating diagnostics, or no-start triage.",
    sortOrder: 3,
  },
  {
    id: "fuel",
    label: "Out of Fuel",
    description: "Safe emergency petrol or diesel delivery to reach the nearest station.",
    sortOrder: 4,
  },
  {
    id: "towing",
    label: "Towing & Recovery",
    description: "Flatbed or recovery dispatch when roadside repair cannot resolve a stall.",
    sortOrder: 5,
  },
  {
    id: "other",
    label: "Other Mechanical Issue",
    description: "Brakes, belts, locks, or unexpected mechanical fault needing assessment.",
    sortOrder: 6,
  },
] as const;

export type ServiceCategoryId = (typeof SERVICE_CATEGORIES)[number]["id"];

export const REQUEST_STATUSES = [
  "requested",
  "assigned",
  "en_route",
  "arrived",
  "diagnosing",
  "quote_pending",
  "quote_approved",
  "servicing",
  "completed",
  "cancelled",
  "escalated_towing",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  requested: "Searching for Mechanic",
  assigned: "Mechanic Assigned",
  en_route: "Mechanic En Route",
  arrived: "Mechanic Arrived",
  diagnosing: "Diagnosing Issue",
  quote_pending: "Awaiting Quote Approval",
  quote_approved: "Quote Approved",
  servicing: "Repair In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  escalated_towing: "Escalated to Towing",
};

/**
 * Valid sequential mechanic transitions.
 * Servicing is strictly locked until `quote_approved` (enforcing the quote approval gate).
 */
export const MECHANIC_ALLOWED_TRANSITIONS: Partial<
  Record<RequestStatus, readonly RequestStatus[]>
> = {
  assigned: ["en_route"],
  en_route: ["arrived"],
  arrived: ["diagnosing"],
  diagnosing: ["escalated_towing"],
  quote_pending: ["escalated_towing"],
  quote_approved: ["servicing"],
  servicing: ["completed"],
};

export function canMechanicTransition(
  current: RequestStatus,
  next: RequestStatus,
): boolean {
  return MECHANIC_ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
}

export const SETTLEMENT_METHODS = ["cash", "sslcommerz", "aamarpay"] as const;
export type SettlementMethod = (typeof SETTLEMENT_METHODS)[number];

export const SETTLEMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;
export type SettlementStatus = (typeof SETTLEMENT_STATUSES)[number];

export const DHAKA_DEFAULT_COORDS = {
  latitude: 23.8103,
  longitude: 90.4125,
} as const;

export function formatBdt(amount: number | string): string {
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(num)) return "৳0";
  return `৳${num.toLocaleString("en-BD", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
