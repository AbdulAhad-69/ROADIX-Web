import { desc, sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { serviceCategories, vehicles } from "./catalog";
import { assignmentStatusEnum, requestStatusEnum, vehicleTypeEnum } from "./enums";
import { users } from "./users";

// Authenticated-only access model: every SOS request belongs to a signed-in motorist.
export const serviceRequests = pgTable(
  "service_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    motoristId: text("motorist_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    vehicleId: uuid("vehicle_id").references(() => vehicles.id, {
      onDelete: "set null",
    }),
    assignedMechanicId: text("assigned_mechanic_id").references(() => users.id, {
      onDelete: "set null",
    }),
    categoryId: text("category_id")
      .notNull()
      .references(() => serviceCategories.id, { onDelete: "restrict" }),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    status: requestStatusEnum("status").notNull().default("requested"),
    locationDescription: text("location_description").notNull(),
    landmarkNotes: text("landmark_notes"),
    issueNotes: text("issue_notes"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    cancellationReason: text("cancellation_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (table) => [
    index("idx_service_requests_motorist").on(table.motoristId, desc(table.createdAt)),
    index("idx_service_requests_mechanic_status").on(
      table.assignedMechanicId,
      table.status,
    ),
    index("idx_service_requests_status_created").on(
      table.status,
      desc(table.createdAt),
    ),
    index("idx_service_requests_category").on(table.categoryId),
    check(
      "chk_request_not_self_assigned",
      sql`${table.assignedMechanicId} is null or ${table.assignedMechanicId} <> ${table.motoristId}`,
    ),
    check(
      "chk_request_lat_bounds",
      sql`${table.latitude} is null or (${table.latitude} >= -90 and ${table.latitude} <= 90)`,
    ),
    check(
      "chk_request_lng_bounds",
      sql`${table.longitude} is null or (${table.longitude} >= -180 and ${table.longitude} <= 180)`,
    ),
  ],
);

export const requestPhotos = pgTable(
  "request_photos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    uploadedBy: text("uploaded_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    cloudinaryPublicId: text("cloudinary_public_id").notNull(),
    secureUrl: text("secure_url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_request_photos_request_sort").on(table.requestId, table.sortOrder),
  ],
);

export const requestAssignments = pgTable(
  "request_assignments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    mechanicId: text("mechanic_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: assignmentStatusEnum("status").notNull(),
    assignedBy: text("assigned_by").references(() => users.id, {
      onDelete: "set null",
    }),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
  },
  (table) => [
    index("idx_request_assignments_request").on(table.requestId, desc(table.createdAt)),
    index("idx_request_assignments_mechanic").on(table.mechanicId, table.status),
  ],
);
