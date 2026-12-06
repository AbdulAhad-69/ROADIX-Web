import { desc, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { quoteItemTypeEnum, quoteStatusEnum } from "./enums";
import { serviceRequests } from "./requests";
import { users } from "./users";

export const diagnosticQuotes = pgTable(
  "diagnostic_quotes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    mechanicId: text("mechanic_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    status: quoteStatusEnum("status").notNull().default("active"),
    currency: text("currency").notNull().default("BDT"),
    laborTotal: numeric("labor_total", { precision: 10, scale: 2 }).notNull(),
    partsTotal: numeric("parts_total", { precision: 10, scale: 2 }).notNull(),
    serviceFee: numeric("service_fee", { precision: 10, scale: 2 })
      .notNull()
      .default("0.00"),
    totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
    mechanicNotes: text("mechanic_notes"),
    revisionNote: text("revision_note"),
    approvedBy: text("approved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("uq_diagnostic_quotes_request_version").on(table.requestId, table.version),
    uniqueIndex("uidx_diagnostic_quotes_one_active")
      .on(table.requestId)
      .where(sql`${table.status} = 'active'`),
    index("idx_diagnostic_quotes_request_version").on(
      table.requestId,
      desc(table.version),
    ),
    check("chk_quote_version_positive", sql`${table.version} >= 1`),
    check(
      "chk_quote_non_negative",
      sql`${table.laborTotal} >= 0 and ${table.partsTotal} >= 0 and ${table.serviceFee} >= 0`,
    ),
    check(
      "chk_quote_exact_total",
      sql`${table.totalAmount} = ${table.laborTotal} + ${table.partsTotal} + ${table.serviceFee} and ${table.totalAmount} > 0`,
    ),
  ],
);

export const quoteLineItems = pgTable(
  "quote_line_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => diagnosticQuotes.id, { onDelete: "cascade" }),
    itemType: quoteItemTypeEnum("item_type").notNull(),
    description: text("description").notNull(),
    quantity: integer("quantity").notNull().default(1),
    unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
    lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    index("idx_quote_line_items_quote_sort").on(table.quoteId, table.sortOrder),
    check("chk_line_item_qty_positive", sql`${table.quantity} >= 1`),
    check("chk_line_item_unit_price_non_neg", sql`${table.unitPrice} >= 0`),
    check(
      "chk_line_item_total_exact",
      sql`${table.lineTotal} = (${table.quantity} * ${table.unitPrice})`,
    ),
  ],
);
