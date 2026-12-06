import { desc, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { vehicleTypeEnum } from "./enums";
import { users } from "./users";

export const serviceCategories = pgTable("service_categories", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const vehicles = pgTable(
  "vehicles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    vehicleType: vehicleTypeEnum("vehicle_type").notNull(),
    make: text("make").notNull(),
    model: text("model").notNull(),
    year: integer("year"),
    licensePlate: text("license_plate").notNull(),
    color: text("color"),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_vehicles_owner_created").on(table.ownerId, desc(table.createdAt)),
    uniqueIndex("uidx_vehicles_one_primary_per_owner")
      .on(table.ownerId)
      .where(sql`${table.isPrimary} = true`),
    check(
      "chk_vehicles_year_range",
      sql`${table.year} is null or (${table.year} >= 1950 and ${table.year} <= 2100)`,
    ),
  ],
);
