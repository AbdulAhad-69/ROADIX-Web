import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["motorist", "mechanic", "admin"]);

export const mechanicVerificationStatusEnum = pgEnum(
  "mechanic_verification_status",
  ["pending", "verified", "rejected"],
);

export const vehicleTypeEnum = pgEnum("vehicle_type", [
  "passenger_car",
  "motorcycle",
  "light_commercial_vehicle",
]);

export const requestStatusEnum = pgEnum("request_status", [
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
]);

export const assignmentStatusEnum = pgEnum("assignment_status", [
  "offered",
  "accepted",
  "declined",
  "reassigned",
  "expired",
]);

export const quoteStatusEnum = pgEnum("quote_status", [
  "active",
  "superseded",
  "approved",
  "revision_requested",
]);

export const quoteItemTypeEnum = pgEnum("quote_item_type", [
  "labor",
  "part",
  "fee",
]);

export const settlementMethodEnum = pgEnum("settlement_method", [
  "cash",
  "sslcommerz",
  "aamarpay",
]);

export const settlementStatusEnum = pgEnum("settlement_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);
