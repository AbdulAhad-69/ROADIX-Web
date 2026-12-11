import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  diagnosticQuotes,
  mechanicProfiles,
  quoteLineItems,
  requestPhotos,
  reviews,
  serviceCategories,
  serviceRequests,
  settlements,
  users,
  vehicles,
} from "@/server/db/schema";
import type { ServiceCategoryId } from "@/shared/constants/roadix";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "@/server/http/errors";
import type {
  DiagnosticQuoteDto,
  QuoteLineItemDto,
  RequestDetail,
  RequestListItem,
  RequestViewer,
  VehicleSummary,
} from "@/shared/types/requests";
import type { CreateRequestInput } from "@/shared/validators/requests";

export interface CreatedRequestSummary {
  id: string;
  status: RequestListItem["status"];
  categoryId: ServiceCategoryId;
  vehicleType: RequestListItem["vehicleType"];
  locationDescription: string;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export async function createServiceRequest(
  motoristId: string,
  input: CreateRequestInput,
): Promise<CreatedRequestSummary> {
  return getDb().transaction(async (tx) => {
    const [category] = await tx
      .select({ id: serviceCategories.id, isActive: serviceCategories.isActive })
      .from(serviceCategories)
      .where(eq(serviceCategories.id, input.categoryId))
      .limit(1);

    if (!category || !category.isActive) {
      throw new BadRequestError("Selected breakdown category is unavailable.");
    }

    if (input.vehicleId) {
      const [ownedVehicle] = await tx
        .select({ id: vehicles.id })
        .from(vehicles)
        .where(
          and(
            eq(vehicles.id, input.vehicleId),
            eq(vehicles.ownerId, motoristId),
          ),
        )
        .limit(1);

      if (!ownedVehicle) {
        throw new BadRequestError("Selected saved vehicle does not belong to your account.");
      }
    }

    const [created] = await tx
      .insert(serviceRequests)
      .values({
        motoristId,
        vehicleId: input.vehicleId ?? null,
        categoryId: input.categoryId,
        vehicleType: input.vehicleType,
        status: "requested",
        locationDescription: input.locationDescription,
        landmarkNotes: input.landmarkNotes ?? null,
        issueNotes: input.issueNotes ?? null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
      })
      .returning({
        id: serviceRequests.id,
        status: serviceRequests.status,
        categoryId: serviceRequests.categoryId,
        vehicleType: serviceRequests.vehicleType,
        locationDescription: serviceRequests.locationDescription,
        latitude: serviceRequests.latitude,
        longitude: serviceRequests.longitude,
        createdAt: serviceRequests.createdAt,
      });

    if (!created) {
      throw new Error("Failed to insert service request.");
    }

    if (input.photos.length > 0) {
      await tx.insert(requestPhotos).values(
        input.photos.map((photo, index) => ({
          requestId: created.id,
          uploadedBy: motoristId,
          cloudinaryPublicId: photo.publicId,
          secureUrl: photo.secureUrl,
          sortOrder: index,
        })),
      );
    }

    return {
      id: created.id,
      status: created.status,
      categoryId: created.categoryId as ServiceCategoryId,
      vehicleType: created.vehicleType,
      locationDescription: created.locationDescription,
      latitude: created.latitude,
      longitude: created.longitude,
      createdAt: created.createdAt.toISOString(),
    };
  });
}

export async function listMotoristRequests(
  motoristId: string,
): Promise<RequestListItem[]> {
  const rows = await getDb()
    .select({
      id: serviceRequests.id,
      categoryId: serviceRequests.categoryId,
      categoryLabel: serviceCategories.label,
      vehicleType: serviceRequests.vehicleType,
      status: serviceRequests.status,
      locationDescription: serviceRequests.locationDescription,
      latitude: serviceRequests.latitude,
      longitude: serviceRequests.longitude,
      createdAt: serviceRequests.createdAt,
      updatedAt: serviceRequests.updatedAt,
    })
    .from(serviceRequests)
    .innerJoin(
      serviceCategories,
      eq(serviceRequests.categoryId, serviceCategories.id),
    )
    .where(eq(serviceRequests.motoristId, motoristId))
    .orderBy(desc(serviceRequests.createdAt));

  return rows.map((row) => ({
    ...row,
    categoryId: row.categoryId as ServiceCategoryId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getRequestDetail(
  requestId: string,
  viewer: RequestViewer,
): Promise<RequestDetail> {
  const db = getDb();

  const [row] = await db
    .select({
      id: serviceRequests.id,
      motoristId: serviceRequests.motoristId,
      assignedMechanicId: serviceRequests.assignedMechanicId,
      vehicleId: serviceRequests.vehicleId,
      categoryId: serviceRequests.categoryId,
      categoryLabel: serviceCategories.label,
      categoryDescription: serviceCategories.description,
      vehicleType: serviceRequests.vehicleType,
      status: serviceRequests.status,
      locationDescription: serviceRequests.locationDescription,
      landmarkNotes: serviceRequests.landmarkNotes,
      issueNotes: serviceRequests.issueNotes,
      latitude: serviceRequests.latitude,
      longitude: serviceRequests.longitude,
      cancellationReason: serviceRequests.cancellationReason,
      createdAt: serviceRequests.createdAt,
      updatedAt: serviceRequests.updatedAt,
      completedAt: serviceRequests.completedAt,
      cancelledAt: serviceRequests.cancelledAt,
    })
    .from(serviceRequests)
    .innerJoin(
      serviceCategories,
      eq(serviceRequests.categoryId, serviceCategories.id),
    )
    .where(eq(serviceRequests.id, requestId))
    .limit(1);

  if (!row) {
    throw new NotFoundError("Service request not found.");
  }

  const isAllowed =
    row.motoristId === viewer.id ||
    row.assignedMechanicId === viewer.id ||
    viewer.role === "admin";

  if (!isAllowed) {
    throw new ForbiddenError("You do not have access to this service request.");
  }

  const [
    motoristRows,
    vehicleRows,
    mechanicRows,
    photoRows,
    quoteRows,
    settlementRows,
    reviewRows,
  ] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
      })
      .from(users)
      .where(eq(users.id, row.motoristId))
      .limit(1),
    row.vehicleId
      ? db
          .select({
            id: vehicles.id,
            vehicleType: vehicles.vehicleType,
            make: vehicles.make,
            model: vehicles.model,
            year: vehicles.year,
            licensePlate: vehicles.licensePlate,
            color: vehicles.color,
            isPrimary: vehicles.isPrimary,
          })
          .from(vehicles)
          .where(eq(vehicles.id, row.vehicleId))
          .limit(1)
      : Promise.resolve([] as VehicleSummary[]),
    row.assignedMechanicId
      ? db
          .select({
            id: users.id,
            name: users.name,
            phone: users.phone,
            workshopName: mechanicProfiles.workshopName,
            serviceArea: mechanicProfiles.serviceArea,
          })
          .from(users)
          .leftJoin(mechanicProfiles, eq(mechanicProfiles.userId, users.id))
          .where(eq(users.id, row.assignedMechanicId))
          .limit(1)
      : Promise.resolve([]),
    db
      .select({
        id: requestPhotos.id,
        cloudinaryPublicId: requestPhotos.cloudinaryPublicId,
        secureUrl: requestPhotos.secureUrl,
        sortOrder: requestPhotos.sortOrder,
      })
      .from(requestPhotos)
      .where(eq(requestPhotos.requestId, row.id))
      .orderBy(asc(requestPhotos.sortOrder)),
    db
      .select({
        id: diagnosticQuotes.id,
        version: diagnosticQuotes.version,
        status: diagnosticQuotes.status,
        currency: diagnosticQuotes.currency,
        laborTotal: diagnosticQuotes.laborTotal,
        partsTotal: diagnosticQuotes.partsTotal,
        serviceFee: diagnosticQuotes.serviceFee,
        totalAmount: diagnosticQuotes.totalAmount,
        mechanicNotes: diagnosticQuotes.mechanicNotes,
        revisionNote: diagnosticQuotes.revisionNote,
        approvedAt: diagnosticQuotes.approvedAt,
        createdAt: diagnosticQuotes.createdAt,
      })
      .from(diagnosticQuotes)
      .where(eq(diagnosticQuotes.requestId, row.id))
      .orderBy(desc(diagnosticQuotes.version)),
    db
      .select({
        id: settlements.id,
        method: settlements.method,
        status: settlements.status,
        amount: settlements.amount,
        currency: settlements.currency,
        paidAt: settlements.paidAt,
      })
      .from(settlements)
      .where(eq(settlements.requestId, row.id))
      .limit(1),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.requestId, row.id))
      .limit(1),
  ]);

  const quoteIds = quoteRows.map((q) => q.id);
  const lineItemRows =
    quoteIds.length > 0
      ? await db
          .select({
            id: quoteLineItems.id,
            quoteId: quoteLineItems.quoteId,
            itemType: quoteLineItems.itemType,
            description: quoteLineItems.description,
            quantity: quoteLineItems.quantity,
            unitPrice: quoteLineItems.unitPrice,
            lineTotal: quoteLineItems.lineTotal,
            sortOrder: quoteLineItems.sortOrder,
          })
          .from(quoteLineItems)
          .where(inArray(quoteLineItems.quoteId, quoteIds))
          .orderBy(asc(quoteLineItems.sortOrder))
      : [];

  const itemsByQuote = new Map<string, QuoteLineItemDto[]>();
  for (const item of lineItemRows) {
    const existing = itemsByQuote.get(item.quoteId) ?? [];
    existing.push({
      id: item.id,
      itemType: item.itemType,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      sortOrder: item.sortOrder,
    });
    itemsByQuote.set(item.quoteId, existing);
  }

  const quotes: DiagnosticQuoteDto[] = quoteRows.map((q) => ({
    id: q.id,
    version: q.version,
    status: q.status,
    currency: q.currency,
    laborTotal: q.laborTotal,
    partsTotal: q.partsTotal,
    serviceFee: q.serviceFee,
    totalAmount: q.totalAmount,
    mechanicNotes: q.mechanicNotes,
    revisionNote: q.revisionNote,
    approvedAt: q.approvedAt ? q.approvedAt.toISOString() : null,
    createdAt: q.createdAt.toISOString(),
    lineItems: itemsByQuote.get(q.id) ?? [],
  }));

  const motorist = motoristRows[0] ?? {
    id: row.motoristId,
    name: "ROADIX Motorist",
    email: "",
    phone: null,
  };

  return {
    id: row.id,
    status: row.status,
    categoryId: row.categoryId as ServiceCategoryId,
    categoryLabel: row.categoryLabel,
    categoryDescription: row.categoryDescription,
    vehicleType: row.vehicleType,
    locationDescription: row.locationDescription,
    landmarkNotes: row.landmarkNotes,
    issueNotes: row.issueNotes,
    latitude: row.latitude,
    longitude: row.longitude,
    cancellationReason: row.cancellationReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    cancelledAt: row.cancelledAt ? row.cancelledAt.toISOString() : null,
    motorist,
    vehicle: vehicleRows[0] ?? null,
    assignedMechanic: mechanicRows[0] ?? null,
    photos: photoRows,
    quotes,
    settlement: settlementRows[0]
      ? {
          ...settlementRows[0],
          paidAt: settlementRows[0].paidAt
            ? settlementRows[0].paidAt.toISOString()
            : null,
        }
      : null,
    review: reviewRows[0]
      ? {
          ...reviewRows[0],
          createdAt: reviewRows[0].createdAt.toISOString(),
        }
      : null,
  };
}
