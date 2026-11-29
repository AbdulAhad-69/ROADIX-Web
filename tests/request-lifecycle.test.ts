import assert from 'node:assert/strict'
import test from 'node:test'
import {
  LIFECYCLE_STAGES,
  SAMPLE_SYNTHETIC_DRAFT,
  approveActiveQuotation,
  canEnterStage,
  createLifecycleState,
  getActiveQuotation,
  getSupersededQuotations,
  requestQuotationRevision,
  sumQuoteItems,
  transitionLifecycleStage,
} from '../src/features/request-lifecycle/lifecycleModel.ts'

test('defines all 6 required lifecycle stages in sequence', () => {
  assert.deepEqual(
    LIFECYCLE_STAGES.map((stage) => stage.id),
    [
      'submitted',
      'searching',
      'assigned',
      'quote_received',
      'quote_review',
      'service_started',
    ],
  )
})

test('preserves submitted intake data and starts locked at Stage 1', () => {
  const state = createLifecycleState(
    {
      vehicleType: 'motorcycle',
      breakdownCategory: 'puncture',
      locationDescription: 'Near Dhanmondi 27 intersection',
      contactNote: 'Sample contact',
      issueNotes: 'Rear tire flat',
    },
    'motorist_form',
  )

  assert.equal(state.stage, 'submitted')
  assert.equal(state.intake.vehicleType, 'motorcycle')
  assert.equal(state.intake.breakdownCategory, 'puncture')
  assert.equal(
    state.intake.locationDescription,
    'Near Dhanmondi 27 intersection',
  )
  assert.equal(state.quotations.length, 1)
  assert.equal(getActiveQuotation(state).version, 1)
  assert.equal(canEnterStage(state, 'service_started'), false)
})

test('blocks service commencement until explicit active quotation approval', () => {
  const initial = createLifecycleState(SAMPLE_SYNTHETIC_DRAFT, 'synthetic_sample')

  const blockedJump = transitionLifecycleStage(initial, 'service_started')
  assert.ok(blockedJump.error)
  assert.equal(blockedJump.state.stage, 'submitted')

  const unconfirmedApprove = approveActiveQuotation(initial, false)
  assert.ok(unconfirmedApprove.error)
  assert.equal(unconfirmedApprove.state.stage, 'submitted')
  assert.equal(unconfirmedApprove.state.approvedVersion, null)

  const approved = approveActiveQuotation(initial, true)
  assert.equal(approved.error, null)
  assert.equal(approved.state.stage, 'service_started')
  assert.equal(approved.state.approvedVersion, 1)
  assert.equal(getActiveQuotation(approved.state).status, 'approved')
})

test('preserves previous quotation as superseded on revision and invalidates prior approval', () => {
  const initial = createLifecycleState(SAMPLE_SYNTHETIC_DRAFT, 'synthetic_sample')
  const { state: approvedV1 } = approveActiveQuotation(initial, true)
  assert.equal(approvedV1.approvedVersion, 1)

  // Missing reason returns validation error without mutating quotations
  const invalidRevision = requestQuotationRevision(approvedV1, '', '')
  assert.ok(invalidRevision.error)
  assert.equal(invalidRevision.state.quotations.length, 1)

  // Custom request requires a note
  const shortCustom = requestQuotationRevision(
    approvedV1,
    'custom_request',
    'hi',
  )
  assert.ok(shortCustom.error)

  // Valid revision creates v2, preserves v1 as superseded, and re-locks service
  const revised = requestQuotationRevision(approvedV1, 'use_own_part', '')
  assert.equal(revised.error, null)
  assert.equal(revised.state.stage, 'quote_review')
  assert.equal(revised.state.approvedVersion, null)
  assert.equal(revised.state.approvalConfirmed, false)
  assert.equal(canEnterStage(revised.state, 'service_started'), false)

  const active = getActiveQuotation(revised.state)
  const history = getSupersededQuotations(revised.state)
  assert.equal(active.version, 2)
  assert.equal(active.status, 'active')
  assert.equal(history.length, 1)
  assert.equal(history[0].version, 1)
  assert.equal(history[0].status, 'superseded')
  assert.equal(active.total, sumQuoteItems(active.items))
  assert.ok(active.total < history[0].total)

  // Fresh approval of v2 unlocks service commencement again
  const approvedV2 = approveActiveQuotation(revised.state, true)
  assert.equal(approvedV2.error, null)
  assert.equal(approvedV2.state.approvedVersion, 2)
  assert.equal(approvedV2.state.stage, 'service_started')
})
