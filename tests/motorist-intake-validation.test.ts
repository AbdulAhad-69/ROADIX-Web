import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BREAKDOWN_CATEGORIES,
  EMPTY_DRAFT,
  VEHICLE_TYPES,
  type MotoristRequestDraft,
} from '../src/features/motorist-intake/types.ts'
import {
  CONTACT_MAX_LENGTH,
  LOCATION_MAX_LENGTH,
  NOTES_MAX_LENGTH,
  hasValidationErrors,
  validateMotoristDraft,
} from '../src/features/motorist-intake/validation.ts'

test('exposes all approved vehicle types and breakdown categories', () => {
  assert.deepEqual(
    VEHICLE_TYPES.map((item) => item.label),
    ['Passenger car', 'Motorcycle', 'Light commercial vehicle'],
  )
  assert.deepEqual(
    BREAKDOWN_CATEGORIES.map((item) => item.label),
    [
      'Battery / electrical issue',
      'Puncture',
      'Overheating / engine failure',
      'Fuel',
      'Towing',
      'Other mechanical issue',
    ],
  )
})

test('rejects an empty draft with required field errors', () => {
  const errors = validateMotoristDraft(EMPTY_DRAFT)
  assert.equal(hasValidationErrors(errors), true)
  assert.ok(errors.vehicleType)
  assert.ok(errors.breakdownCategory)
  assert.ok(errors.locationDescription)
  assert.equal(errors.contactNote, undefined)
  assert.equal(errors.issueNotes, undefined)
})

test('accepts a valid draft with only required fields', () => {
  const draft: MotoristRequestDraft = {
    vehicleType: 'motorcycle',
    breakdownCategory: 'puncture',
    locationDescription: 'Near Bijoy Sarani signal, west side',
    contactNote: '',
    issueNotes: '',
  }
  const errors = validateMotoristDraft(draft)
  assert.equal(hasValidationErrors(errors), false)
})

test('rejects short or overlong text fields', () => {
  const shortLocation = validateMotoristDraft({
    vehicleType: 'passenger_car',
    breakdownCategory: 'battery_electrical',
    locationDescription: '  ab  ',
    contactNote: 'a'.repeat(CONTACT_MAX_LENGTH + 1),
    issueNotes: 'b'.repeat(NOTES_MAX_LENGTH + 1),
  })
  assert.ok(shortLocation.locationDescription)
  assert.ok(shortLocation.contactNote)
  assert.ok(shortLocation.issueNotes)

  const longLocation = validateMotoristDraft({
    vehicleType: 'light_commercial_vehicle',
    breakdownCategory: 'towing',
    locationDescription: 'x'.repeat(LOCATION_MAX_LENGTH + 1),
    contactNote: '',
    issueNotes: '',
  })
  assert.ok(longLocation.locationDescription)
})
