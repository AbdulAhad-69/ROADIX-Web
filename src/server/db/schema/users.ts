import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import {
  mechanicVerificationStatusEnum,
  userRoleEnum,
  vehicleTypeEnum,
} from "./enums";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    imagePublicId: text("image_public_id"),
    phone: text("phone"),
    role: userRoleEnum("role").notNull().default("motorist"),
    requestedRole: userRoleEnum("requested_role").notNull().default("motorist"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_users_role").on(table.role),
    check(
      "chk_users_requested_role_non_admin",
      sql`${table.requestedRole} in ('motorist', 'mechanic')`,
    ),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_sessions_user_id").on(table.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_accounts_user_id").on(table.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_verifications_identifier").on(table.identifier)],
);

// Sensitive NID identity columns are omitted until privacy & retention rules are approved.
export const mechanicProfiles = pgTable(
  "mechanic_profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    workshopName: text("workshop_name").notNull(),
    workshopPhotoUrl: text("workshop_photo_url"),
    workshopPhotoPublicId: text("workshop_photo_public_id"),
    serviceArea: text("service_area"),
    vehicleSpecializations: vehicleTypeEnum("vehicle_specializations")
      .array()
      .notNull()
      .default(sql`'{}'::vehicle_type[]`),
    serviceCategoryIds: text("service_category_ids")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    verificationStatus: mechanicVerificationStatusEnum("verification_status")
      .notNull()
      .default("pending"),
    isOnline: boolean("is_online").notNull().default(false),
    reviewedBy: text("reviewed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_mechanic_profiles_verification").on(table.verificationStatus),
    index("idx_mechanic_profiles_online_verified").on(
      table.isOnline,
      table.verificationStatus,
    ),
    check(
      "chk_mechanic_online_requires_verified",
      sql`not ${table.isOnline} or ${table.verificationStatus} = 'verified'`,
    ),
  ],
);
