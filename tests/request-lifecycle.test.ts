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

test('keeps earlier quotations strictly immutable across multiple revisions and approves only the active version', () => {
  const s1 = createLifecycleState(SAMPLE_SYNTHETIC_DRAFT, 'synthetic_sample')
  const v1Snapshot = structuredClone(getActiveQuotation(s1))

  const { state: s2 } = requestQuotationRevision(s1, 'use_own_part', '')
  const v2Snapshot = structuredClone(getActiveQuotation(s2))

  const { state: s3 } = requestQuotationRevision(s2, 'essential_labor_only', '')
  const { state: s3Approved } = approveActiveQuotation(s3, true)

  const history = getSupersededQuotations(s3Approved)
  const active = getActiveQuotation(s3Approved)

  assert.equal(history.length, 2)
  assert.equal(history[0].version, 1)
  assert.equal(history[0].status, 'superseded')
  assert.deepEqual(history[0].items, v1Snapshot.items)
  assert.equal(history[0].total, v1Snapshot.total)

  assert.equal(history[1].version, 2)
  assert.equal(history[1].status, 'superseded')
  assert.deepEqual(history[1].items, v2Snapshot.items)
  assert.equal(history[1].total, v2Snapshot.total)

  assert.equal(active.version, 3)
  assert.equal(active.status, 'approved')
  assert.equal(s3Approved.approvedVersion, 3)
})
