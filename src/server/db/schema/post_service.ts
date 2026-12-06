import { desc, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { settlementMethodEnum, settlementStatusEnum } from "./enums";
import { diagnosticQuotes } from "./quotes";
import { serviceRequests } from "./requests";
import { users } from "./users";

// v1 records Cash / Offline settlements; gateway columns support future SSLCommerz & AamarPay sandbox swap.
export const settlements = pgTable(
  "settlements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id")
      .notNull()
      .unique()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => diagnosticQuotes.id, { onDelete: "restrict" }),
    method: settlementMethodEnum("method").notNull().default("cash"),
    status: settlementStatusEnum("status").notNull().default("pending"),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("BDT"),
    recordedBy: text("recorded_by").references(() => users.id, {
      onDelete: "set null",
    }),
    providerTransactionId: text("provider_transaction_id"),
    gatewayMetadata: jsonb("gateway_metadata").$type<Record<string, unknown>>(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_settlements_status_created").on(table.status, desc(table.createdAt)),
    check("chk_settlement_amount_positive", sql`${table.amount} > 0`),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id")
      .notNull()
      .unique()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    motoristId: text("motorist_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    mechanicId: text("mechanic_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_reviews_mechanic_created").on(table.mechanicId, desc(table.createdAt)),
    check("chk_review_rating_bounds", sql`${table.rating} >= 1 and ${table.rating} <= 5`),
  ],
);
