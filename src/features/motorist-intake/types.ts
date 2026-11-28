export const VEHICLE_TYPES = [
  {
    id: 'passenger_car',
    label: 'Passenger car',
    hint: 'Sedan, hatchback, SUV, or microbus',
  },
  {
    id: 'motorcycle',
    label: 'Motorcycle',
    hint: 'Two-wheeler or scooter',
  },
  {
    id: 'light_commercial_vehicle',
    label: 'Light commercial vehicle',
    hint: 'Pickup, small van, or delivery vehicle',
  },
] as const

export const BREAKDOWN_CATEGORIES = [
  {
    id: 'battery_electrical',
    label: 'Battery / electrical issue',
    hint: 'Dead battery, starter, alternator, or lighting fault',
  },
  {
    id: 'puncture',
    label: 'Puncture',
    hint: 'Flat tire or spare-wheel assistance',
  },
  {
    id: 'overheating_engine',
    label: 'Overheating / engine failure',
    hint: 'Engine stall, coolant overheating, or warning light',
  },
  {
    id: 'fuel',
    label: 'Fuel',
    hint: 'Out of fuel or fuel delivery needed',
  },
  {
    id: 'towing',
    label: 'Towing',
    hint: 'Vehicle cannot be driven and needs recovery transport',
  },
  {
    id: 'other',
    label: 'Other mechanical issue',
    hint: 'Unlisted roadside fault, steering, brake, or diagnostic check',
  },
] as const

export type VehicleTypeId = (typeof VEHICLE_TYPES)[number]['id']
export type BreakdownCategoryId = (typeof BREAKDOWN_CATEGORIES)[number]['id']

export interface MotoristRequestDraft {
  vehicleType: VehicleTypeId | ''
  breakdownCategory: BreakdownCategoryId | ''
  locationDescription: string
  contactNote: string
  issueNotes: string
}

export interface MotoristRequestValidationErrors {
  vehicleType?: string
  breakdownCategory?: string
  locationDescription?: string
  contactNote?: string
  issueNotes?: string
}

export const EMPTY_DRAFT: MotoristRequestDraft = {
  vehicleType: '',
  breakdownCategory: '',
  locationDescription: '',
  contactNote: '',
  issueNotes: '',
}

export function getVehicleTypeLabel(id: VehicleTypeId): string {
  return VEHICLE_TYPES.find((item) => item.id === id)?.label ?? id
}

export function getBreakdownCategoryLabel(id: BreakdownCategoryId): string {
  return BREAKDOWN_CATEGORIES.find((item) => item.id === id)?.label ?? id
}
