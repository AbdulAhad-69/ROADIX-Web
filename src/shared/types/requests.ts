import type {
  RequestStatus,
  ServiceCategoryId,
  SettlementMethod,
  SettlementStatus,
  UserRole,
  VehicleType,
} from "@/shared/constants/roadix";

export interface VehicleSummary {
  id: string;
  vehicleType: VehicleType;
  make: string;
  model: string;
  year: number | null;
  licensePlate: string;
  color: string | null;
  isPrimary: boolean;
}

export interface RequestListItem {
  id: string;
  categoryId: ServiceCategoryId;
  categoryLabel: string;
  vehicleType: VehicleType;
  status: RequestStatus;
  locationDescription: string;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestPhotoDto {
  id: string;
  cloudinaryPublicId: string;
  secureUrl: string;
  sortOrder: number;
}

export interface QuoteLineItemDto {
  id: string;
  itemType: "labor" | "part" | "fee";
  description: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  sortOrder: number;
}

export interface DiagnosticQuoteDto {
  id: string;
  version: number;
  status: "active" | "superseded" | "approved" | "revision_requested";
  currency: string;
  laborTotal: string;
  partsTotal: string;
  serviceFee: string;
  totalAmount: string;
  mechanicNotes: string | null;
  revisionNote: string | null;
  approvedAt: string | null;
  createdAt: string;
  lineItems: QuoteLineItemDto[];
}

export interface RequestDetail {
  id: string;
  status: RequestStatus;
  categoryId: ServiceCategoryId;
  categoryLabel: string;
  categoryDescription: string;
  vehicleType: VehicleType;
  locationDescription: string;
  landmarkNotes: string | null;
  issueNotes: string | null;
  latitude: number | null;
  longitude: number | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  motorist: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  vehicle: VehicleSummary | null;
  assignedMechanic: {
    id: string;
    name: string;
    phone: string | null;
    workshopName: string | null;
    serviceArea: string | null;
  } | null;
  photos: RequestPhotoDto[];
  quotes: DiagnosticQuoteDto[];
  settlement: {
    id: string;
    method: SettlementMethod;
    status: SettlementStatus;
    amount: string;
    currency: string;
    paidAt: string | null;
  } | null;
  review: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
  } | null;
}

export interface RequestViewer {
  id: string;
  role: UserRole;
}
