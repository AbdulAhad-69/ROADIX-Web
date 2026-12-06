import { relations } from "drizzle-orm";
import { serviceCategories, vehicles } from "./catalog";
import { reviews, settlements } from "./post_service";
import { diagnosticQuotes, quoteLineItems } from "./quotes";
import { requestAssignments, requestPhotos, serviceRequests } from "./requests";
import { adminAuditLogs, notifications } from "./system";
import { accounts, mechanicProfiles, sessions, users } from "./users";

export * from "./enums";
export * from "./users";
export * from "./catalog";
export * from "./requests";
export * from "./quotes";
export * from "./post_service";
export * from "./system";

export const usersRelations = relations(users, ({ one, many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  mechanicProfile: one(mechanicProfiles, {
    fields: [users.id],
    references: [mechanicProfiles.userId],
  }),
  vehicles: many(vehicles),
  motoristRequests: many(serviceRequests, { relationName: "motorist_requests" }),
  assignedRequests: many(serviceRequests, { relationName: "mechanic_requests" }),
  reviewsWritten: many(reviews, { relationName: "motorist_reviews" }),
  reviewsReceived: many(reviews, { relationName: "mechanic_reviews" }),
  notifications: many(notifications),
  auditLogs: many(adminAuditLogs),
}));

export const mechanicProfilesRelations = relations(mechanicProfiles, ({ one }) => ({
  user: one(users, {
    fields: [mechanicProfiles.userId],
    references: [users.id],
  }),
}));

export const vehiclesRelations = relations(vehicles, ({ one }) => ({
  owner: one(users, {
    fields: [vehicles.ownerId],
    references: [users.id],
  }),
}));

export const serviceRequestsRelations = relations(
  serviceRequests,
  ({ one, many }) => ({
    motorist: one(users, {
      fields: [serviceRequests.motoristId],
      references: [users.id],
      relationName: "motorist_requests",
    }),
    assignedMechanic: one(users, {
      fields: [serviceRequests.assignedMechanicId],
      references: [users.id],
      relationName: "mechanic_requests",
    }),
    vehicle: one(vehicles, {
      fields: [serviceRequests.vehicleId],
      references: [vehicles.id],
    }),
    category: one(serviceCategories, {
      fields: [serviceRequests.categoryId],
      references: [serviceCategories.id],
    }),
    photos: many(requestPhotos),
    assignments: many(requestAssignments),
    quotes: many(diagnosticQuotes),
    settlement: one(settlements, {
      fields: [serviceRequests.id],
      references: [settlements.requestId],
    }),
    review: one(reviews, {
      fields: [serviceRequests.id],
      references: [reviews.requestId],
    }),
  }),
);

export const requestPhotosRelations = relations(requestPhotos, ({ one }) => ({
  request: one(serviceRequests, {
    fields: [requestPhotos.requestId],
    references: [serviceRequests.id],
  }),
}));

export const diagnosticQuotesRelations = relations(
  diagnosticQuotes,
  ({ one, many }) => ({
    request: one(serviceRequests, {
      fields: [diagnosticQuotes.requestId],
      references: [serviceRequests.id],
    }),
    mechanic: one(users, {
      fields: [diagnosticQuotes.mechanicId],
      references: [users.id],
    }),
    lineItems: many(quoteLineItems),
  }),
);

export const quoteLineItemsRelations = relations(quoteLineItems, ({ one }) => ({
  quote: one(diagnosticQuotes, {
    fields: [quoteLineItems.quoteId],
    references: [diagnosticQuotes.id],
  }),
}));

export const settlementsRelations = relations(settlements, ({ one }) => ({
  request: one(serviceRequests, {
    fields: [settlements.requestId],
    references: [serviceRequests.id],
  }),
  quote: one(diagnosticQuotes, {
    fields: [settlements.quoteId],
    references: [diagnosticQuotes.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  request: one(serviceRequests, {
    fields: [reviews.requestId],
    references: [serviceRequests.id],
  }),
  motorist: one(users, {
    fields: [reviews.motoristId],
    references: [users.id],
    relationName: "motorist_reviews",
  }),
  mechanic: one(users, {
    fields: [reviews.mechanicId],
    references: [users.id],
    relationName: "mechanic_reviews",
  }),
}));
