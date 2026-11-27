import {
  BREAKDOWN_CATEGORIES,
  VEHICLE_TYPES,
  type BreakdownCategoryId,
  type MotoristRequestDraft,
  type MotoristRequestValidationErrors,
  type VehicleTypeId,
} from './types.ts'

export const LOCATION_MIN_LENGTH = 5
export const LOCATION_MAX_LENGTH = 240
export const CONTACT_MAX_LENGTH = 60
export const NOTES_MAX_LENGTH = 300

const VALID_VEHICLE_IDS = new Set<string>(VEHICLE_TYPES.map((item) => item.id))
const VALID_BREAKDOWN_IDS = new Set<string>(
  BREAKDOWN_CATEGORIES.map((item) => item.id),
)

export function isVehicleTypeId(value: string): value is VehicleTypeId {
  return VALID_VEHICLE_IDS.has(value)
}

export function isBreakdownCategoryId(
  value: string,
): value is BreakdownCategoryId {
  return VALID_BREAKDOWN_IDS.has(value)
}

export function validateMotoristDraft(
  draft: MotoristRequestDraft,
): MotoristRequestValidationErrors {
  const errors: MotoristRequestValidationErrors = {}

  if (!draft.vehicleType || !isVehicleTypeId(draft.vehicleType)) {
    errors.vehicleType =
      'Select one of the supported vehicle types to continue.'
  }

  if (
    !draft.breakdownCategory ||
    !isBreakdownCategoryId(draft.breakdownCategory)
  ) {
    errors.breakdownCategory =
      'Select the breakdown or service category that best fits your situation.'
  }

  const location = draft.locationDescription.trim()
  if (!location) {
    errors.locationDescription =
      'Enter your road name, intersection, or nearby landmark so a responder could find you.'
  } else if (location.length < LOCATION_MIN_LENGTH) {
    errors.locationDescription = `Add a bit more location detail (at least ${LOCATION_MIN_LENGTH} characters).`
  } else if (location.length > LOCATION_MAX_LENGTH) {
    errors.locationDescription = `Keep the location description under ${LOCATION_MAX_LENGTH} characters.`
  }

  if (draft.contactNote.trim().length > CONTACT_MAX_LENGTH) {
    errors.contactNote = `Keep the optional contact note under ${CONTACT_MAX_LENGTH} characters.`
  }

  if (draft.issueNotes.trim().length > NOTES_MAX_LENGTH) {
    errors.issueNotes = `Keep additional details under ${NOTES_MAX_LENGTH} characters.`
  }

  return errors
}

export function hasValidationErrors(
  errors: MotoristRequestValidationErrors,
): boolean {
  return Object.keys(errors).length > 0
}
