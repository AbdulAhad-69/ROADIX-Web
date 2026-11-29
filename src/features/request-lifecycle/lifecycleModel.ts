import type {
  BreakdownCategoryId,
  MotoristRequestDraft,
  VehicleTypeId,
} from '../motorist-intake/types.ts'

export type LifecycleStageId =
  | 'submitted'
  | 'searching'
  | 'assigned'
  | 'quote_received'
  | 'quote_review'
  | 'service_started'

export interface LifecycleStageMeta {
  id: LifecycleStageId
  index: number
  shortLabel: string
  label: string
  badgeLabel: string
}

export const LIFECYCLE_STAGES: readonly LifecycleStageMeta[] = [
  {
    id: 'submitted',
    index: 1,
    shortLabel: 'Submitted',
    label: 'Request submitted',
    badgeLabel: 'Local draft',
  },
  {
    id: 'searching',
    index: 2,
    shortLabel: 'Search',
    label: 'Assistance search — simulated',
    badgeLabel: 'Simulated search',
  },
  {
    id: 'assigned',
    index: 3,
    shortLabel: 'Assigned',
    label: 'Mechanic assigned — illustrative',
    badgeLabel: 'Illustrative profile',
  },
  {
    id: 'quote_received',
    index: 4,
    shortLabel: 'Quotation',
    label: 'Itemized quotation received',
    badgeLabel: 'Synthetic example',
  },
  {
    id: 'quote_review',
    index: 5,
    shortLabel: 'Approval',
    label: 'Quotation approval or revision',
    badgeLabel: 'Approval gate',
  },
  {
    id: 'service_started',
    index: 6,
    shortLabel: 'Commenced',
    label: 'Service commencement — simulated',
    badgeLabel: 'Simulated confirmation',
  },
] as const

export interface SubmittedIntakeSnapshot {
  referenceId: string
  vehicleType: VehicleTypeId
  breakdownCategory: BreakdownCategoryId
  locationDescription: string
  contactNote: string
  issueNotes: string
  source: 'motorist_form' | 'synthetic_sample'
}

export const SAMPLE_SYNTHETIC_DRAFT: MotoristRequestDraft = {
  vehicleType: 'passenger_car',
  breakdownCategory: 'battery_electrical',
  locationDescription:
    'Opposite Mirpur 10 roundabout, heading toward Agargaon (synthetic sample)',
  contactNote: 'Sample caller note (demo only)',
  issueNotes: 'Hazard lights active; engine silent on ignition.',
}

export interface IllustrativeProviderProfile {
  id: string
  technicianName: string
  workshopName: string
  zoneLabel: string
  specialtySummary: string
  credentials: readonly string[]
  equipmentCarried: readonly string[]
}

const PROVIDERS_BY_CATEGORY: Record<
  BreakdownCategoryId,
  IllustrativeProviderProfile
> = {
  battery_electrical: {
    id: 'PROV-SYN-01',
    technicianName: 'Tariqul Hasan (Illustrative)',
    workshopName: 'Dhaka Auto Electrical Mobile Unit — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Battery diagnostics, jump-start & alternator triage',
    credentials: [
      'Identity vetted (illustrative example)',
      'Workshop registration reviewed (illustrative)',
      'Electrical diagnostic kit verified (illustrative)',
    ],
    equipmentCarried: [
      '12V/24V portable jump-starter',
      'Digital battery & alternator load tester',
      'Terminal cleaning & fuse kit',
    ],
  },
  puncture: {
    id: 'PROV-SYN-02',
    technicianName: 'Kamrul Islam (Illustrative)',
    workshopName: 'Rapid Tire & Wheel Support — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Roadside puncture repair, valve stem & spare fitting',
    credentials: [
      'Identity vetted (illustrative example)',
      'Workshop registration reviewed (illustrative)',
      'Tire & torque tooling verified (illustrative)',
    ],
    equipmentCarried: [
      'Hydraulic floor jack & torque wrench',
      'Tubeless plug & valve replacement kit',
      'Portable high-pressure air compressor',
    ],
  },
  overheating_engine: {
    id: 'PROV-SYN-03',
    technicianName: 'Mahmudur Rahman (Illustrative)',
    workshopName: 'Metro Roadside Mechanical Care — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Cooling system triage, belt checks & OBD-II scan',
    credentials: [
      'Identity vetted (illustrative example)',
      'Workshop registration reviewed (illustrative)',
      'Engine diagnostic scanner verified (illustrative)',
    ],
    equipmentCarried: [
      'OBD-II fault code reader',
      'Coolant pressure & hose clamp kit',
      'Safety cones & thermal inspection gauge',
    ],
  },
  fuel: {
    id: 'PROV-SYN-04',
    technicianName: 'Nayeem Chowdhury (Illustrative)',
    workshopName: 'Highway Mobility Assist Unit — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Emergency fuel delivery & fuel-line priming',
    credentials: [
      'Identity vetted (illustrative example)',
      'Workshop registration reviewed (illustrative)',
      'Sealed safety container handling (illustrative)',
    ],
    equipmentCarried: [
      'Certified sealed emergency fuel canister',
      'Spill-safe funnel & fuel priming pump',
      'Reflective roadside hazard markers',
    ],
  },
  towing: {
    id: 'PROV-SYN-05',
    technicianName: 'Shafiqul Alam (Illustrative)',
    workshopName: 'SafeLift Recovery Transport — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Flatbed & wheel-lift vehicle recovery transport',
    credentials: [
      'Identity vetted (illustrative example)',
      'Recovery partner license reviewed (illustrative)',
      'Winch & tie-down gear verified (illustrative)',
    ],
    equipmentCarried: [
      'Hydraulic winch & wheel-strap harness',
      'Soft-strap motorcycle & low-clearance adapter',
      'High-visibility recovery beacon bar',
    ],
  },
  other: {
    id: 'PROV-SYN-06',
    technicianName: 'Rafiqul Bari (Illustrative)',
    workshopName: 'General Roadside Inspection Unit — Sample',
    zoneLabel: 'Metropolitan Dhaka sector (illustrative)',
    specialtySummary: 'Multi-point roadside mechanical assessment',
    credentials: [
      'Identity vetted (illustrative example)',
      'Workshop registration reviewed (illustrative)',
      'General mechanical toolkit verified (illustrative)',
    ],
    equipmentCarried: [
      'Multi-point mechanical hand & socket set',
      'OBD-II diagnostic scanner & multimeter',
      'Roadside safety & wheel chock kit',
    ],
  },
}

export function getIllustrativeProvider(
  category: BreakdownCategoryId,
): IllustrativeProviderProfile {
  return PROVIDERS_BY_CATEGORY[category]
}

export type QuoteLineCategory =
  | 'service_charge'
  | 'labor'
  | 'parts'
  | 'additional'

export type QuoteLineChangeTag = 'unchanged' | 'adjusted' | 'removed'

export interface QuotationLineItem {
  id: string
  category: QuoteLineCategory
  label: string
  description: string
  amount: number
  changeTag: QuoteLineChangeTag
}

export type QuotationStatus = 'active' | 'superseded' | 'approved'

export interface SyntheticQuotation {
  version: number
  status: QuotationStatus
  isSyntheticExample: true
  currencyNote: string
  items: readonly QuotationLineItem[]
  total: number
  revisionReasonLabel?: string
  revisionNote?: string
  providerResponseSummary?: string
}

export type RevisionReasonId =
  | 'use_own_part'
  | 'essential_labor_only'
  | 'clarify_service_fee'
  | 'custom_request'

export const REVISION_REASONS: readonly {
  id: RevisionReasonId
  label: string
  hint: string
}[] = [
  {
    id: 'use_own_part',
    label: 'Remove replacement part / use item I already have',
    hint: 'Illustrative example: sets the replacement part line to 0 and keeps inspection + labor.',
  },
  {
    id: 'essential_labor_only',
    label: 'Limit scope to essential roadside recovery labor',
    hint: 'Illustrative example: narrows labor scope to getting the vehicle safely movable.',
  },
  {
    id: 'clarify_service_fee',
    label: 'Review callout & additional diagnostic charges',
    hint: 'Illustrative example: removes optional additional fee and consolidates inspection.',
  },
  {
    id: 'custom_request',
    label: 'Other revision request (explain below)',
    hint: 'Describe the specific adjustment you want the technician to review.',
  },
] as const

const BASE_QUOTE_TEMPLATES: Record<
  BreakdownCategoryId,
  {
    laborLabel: string
    laborDesc: string
    laborAmount: number
    partsLabel: string
    partsDesc: string
    partsAmount: number
    serviceAmount: number
    additionalLabel: string
    additionalDesc: string
    additionalAmount: number
  }
> = {
  battery_electrical: {
    laborLabel: 'Jump-start & electrical circuit labor',
    laborDesc: 'Safe boost procedure, terminal cleaning, and charging test',
    laborAmount: 650,
    partsLabel: 'Battery terminal clamp & fuse set (example)',
    partsDesc: 'Optional replacement connector if corrosion prevents start',
    partsAmount: 450,
    serviceAmount: 350,
    additionalLabel: 'Alternator voltage load check',
    additionalDesc: 'Diagnostic verification after engine start',
    additionalAmount: 200,
  },
  puncture: {
    laborLabel: 'Roadside tire removal & fitting labor',
    laborDesc: 'Safe jacking, puncture plug or spare-wheel installation',
    laborAmount: 500,
    partsLabel: 'Heavy-duty tubeless plug & valve kit (example)',
    partsDesc: 'Consumable seal kit and replacement valve stem',
    partsAmount: 350,
    serviceAmount: 300,
    additionalLabel: 'Wheel lug torque & pressure check',
    additionalDesc: 'Post-fit safety balance and pressure check on all tires',
    additionalAmount: 150,
  },
  overheating_engine: {
    laborLabel: 'Cooling system & roadside triage labor',
    laborDesc: 'Safe pressure relief, hose inspection, and thermostat check',
    laborAmount: 850,
    partsLabel: 'Coolant refill & clamp kit (example)',
    partsDesc: 'Premixed coolant top-up and replacement hose clamp',
    partsAmount: 600,
    serviceAmount: 400,
    additionalLabel: 'OBD-II thermal fault scan',
    additionalDesc: 'Engine control unit scan for overheating fault codes',
    additionalAmount: 250,
  },
  fuel: {
    laborLabel: 'Emergency fuel transfer & priming labor',
    laborDesc: 'Safe refueling and fuel-line priming if tank ran dry',
    laborAmount: 400,
    partsLabel: 'Emergency fuel allocation (example)',
    partsDesc: 'Illustrative starter quantity to reach the nearest station',
    partsAmount: 550,
    serviceAmount: 300,
    additionalLabel: 'Sealed safety canister handling',
    additionalDesc: 'Compliant transport and spill-prevention handling',
    additionalAmount: 150,
  },
  towing: {
    laborLabel: 'Winch loading & secure tie-down labor',
    laborDesc: 'Wheel-strap securing and careful ramp loading',
    laborAmount: 950,
    partsLabel: 'Low-clearance soft-strap harness setup (example)',
    partsDesc: 'Protective wheel-strap hardware for bumper safety',
    partsAmount: 300,
    serviceAmount: 750,
    additionalLabel: 'Short-corridor recovery transport (example)',
    additionalDesc: 'Illustrative base transport allocation to chosen workshop',
    additionalAmount: 500,
  },
  other: {
    laborLabel: 'On-site mechanical assessment & triage labor',
    laborDesc: 'Hands-on mechanical fault isolation and temporary stabilization',
    laborAmount: 700,
    partsLabel: 'Standard fastener & belt consumable kit (example)',
    partsDesc: 'Illustrative minor hardware if replacement is required',
    partsAmount: 400,
    serviceAmount: 350,
    additionalLabel: 'Multi-point roadside safety inspection',
    additionalDesc: 'Diagnostic verification before returning to traffic',
    additionalAmount: 200,
  },
}

export function sumQuoteItems(items: readonly QuotationLineItem[]): number {
  return items.reduce((acc, item) => acc + item.amount, 0)
}

export function createInitialQuotation(
  category: BreakdownCategoryId,
): SyntheticQuotation {
  const tpl = BASE_QUOTE_TEMPLATES[category]
  const items: QuotationLineItem[] = [
    {
      id: 'service_charge',
      category: 'service_charge',
      label: 'On-site callout & dispatch charge',
      description: 'Illustrative technician arrival and roadside setup',
      amount: tpl.serviceAmount,
      changeTag: 'unchanged',
    },
    {
      id: 'labor',
      category: 'labor',
      label: tpl.laborLabel,
      description: tpl.laborDesc,
      amount: tpl.laborAmount,
      changeTag: 'unchanged',
    },
    {
      id: 'parts',
      category: 'parts',
      label: tpl.partsLabel,
      description: tpl.partsDesc,
      amount: tpl.partsAmount,
      changeTag: 'unchanged',
    },
    {
      id: 'additional',
      category: 'additional',
      label: tpl.additionalLabel,
      description: tpl.additionalDesc,
      amount: tpl.additionalAmount,
      changeTag: 'unchanged',
    },
  ]

  return {
    version: 1,
    status: 'active',
    isSyntheticExample: true,
    currencyNote: 'Synthetic example amounts (BDT) — not real ROADIX pricing',
    items,
    total: sumQuoteItems(items),
  }
}

export interface LifecycleState {
  stage: LifecycleStageId
  intake: SubmittedIntakeSnapshot
  provider: IllustrativeProviderProfile
  quotations: readonly SyntheticQuotation[]
  approvedVersion: number | null
  approvalConfirmed: boolean
  announcement: string
}

export function createLifecycleState(
  draft: MotoristRequestDraft,
  source: 'motorist_form' | 'synthetic_sample',
): LifecycleState {
  const vehicleType: VehicleTypeId = draft.vehicleType || 'passenger_car'
  const breakdownCategory: BreakdownCategoryId =
    draft.breakdownCategory || 'battery_electrical'

  const intake: SubmittedIntakeSnapshot = {
    referenceId: source === 'motorist_form' ? 'SYN-DRAFT-01' : 'SYN-SAMPLE-01',
    vehicleType,
    breakdownCategory,
    locationDescription: draft.locationDescription.trim(),
    contactNote: draft.contactNote.trim(),
    issueNotes: draft.issueNotes.trim(),
    source,
  }

  return {
    stage: 'submitted',
    intake,
    provider: getIllustrativeProvider(breakdownCategory),
    quotations: [createInitialQuotation(breakdownCategory)],
    approvedVersion: null,
    approvalConfirmed: false,
    announcement:
      'Synthetic lifecycle loaded at Stage 1: Request submitted (local prototype).',
  }
}

export function getActiveQuotation(state: LifecycleState): SyntheticQuotation {
  return state.quotations[state.quotations.length - 1]
}

export function getSupersededQuotations(
  state: LifecycleState,
): readonly SyntheticQuotation[] {
  return state.quotations.slice(0, -1)
}

export function canEnterStage(
  state: LifecycleState,
  target: LifecycleStageId,
): boolean {
  if (target !== 'service_started') {
    return true
  }
  const active = getActiveQuotation(state)
  return state.approvedVersion === active.version && active.status === 'approved'
}

export function transitionLifecycleStage(
  state: LifecycleState,
  target: LifecycleStageId,
): { state: LifecycleState; error: string | null } {
  if (!canEnterStage(state, target)) {
    return {
      state,
      error:
        'Service commencement is locked until you explicitly approve the active quotation version.',
    }
  }

  const meta = LIFECYCLE_STAGES.find((item) => item.id === target)
  return {
    state: {
      ...state,
      stage: target,
      announcement: meta
        ? `Moved to Stage ${meta.index} of 6: ${meta.label}.`
        : `Moved to ${target}.`,
    },
    error: null,
  }
}

export function requestQuotationRevision(
  state: LifecycleState,
  reasonId: RevisionReasonId | '',
  customNote: string,
): { state: LifecycleState; error: string | null } {
  const reason = REVISION_REASONS.find((item) => item.id === reasonId)
  if (!reason) {
    return {
      state,
      error: 'Select a revision reason before submitting a revision request.',
    }
  }

  const trimmedNote = customNote.trim()
  if (reason.id === 'custom_request' && trimmedNote.length < 6) {
    return {
      state,
      error:
        'Describe the revision you want (at least 6 characters) before sending the request.',
    }
  }

  const current = getActiveQuotation(state)
  const nextVersion = current.version + 1

  const nextItems: QuotationLineItem[] = current.items.map((item) => {
    if (reason.id === 'use_own_part' && item.id === 'parts') {
      return {
        ...item,
        amount: 0,
        description:
          'Removed per motorist revision — using customer-supplied item (synthetic example)',
        changeTag: 'removed',
      }
    }

    if (reason.id === 'essential_labor_only' && item.id === 'labor') {
      const reduced = Math.max(250, Math.round(item.amount * 0.75))
      return {
        ...item,
        amount: reduced,
        description:
          'Narrowed to essential curbside stabilization labor only (synthetic example)',
        changeTag: 'adjusted',
      }
    }

    if (reason.id === 'clarify_service_fee' && item.id === 'additional') {
      return {
        ...item,
        amount: 0,
        description:
          'Waived optional additional check — included in base callout (synthetic example)',
        changeTag: 'removed',
      }
    }

    if (reason.id === 'custom_request' && item.id === 'additional') {
      const adjusted = Math.max(0, item.amount - 100)
      return {
        ...item,
        amount: adjusted,
        description: `Adjusted following motorist note: "${trimmedNote.slice(0, 80)}" (synthetic example)`,
        changeTag: adjusted === 0 ? 'removed' : 'adjusted',
      }
    }

    return {
      ...item,
      changeTag: 'unchanged',
    }
  })

  const supersededQuotations: SyntheticQuotation[] = state.quotations.map(
    (q) => ({
      ...q,
      status: 'superseded',
    }),
  )

  const revisedQuotation: SyntheticQuotation = {
    version: nextVersion,
    status: 'active',
    isSyntheticExample: true,
    currencyNote: current.currencyNote,
    items: nextItems,
    total: sumQuoteItems(nextItems),
    revisionReasonLabel: reason.label,
    revisionNote: trimmedNote || undefined,
    providerResponseSummary:
      'Illustrative provider updated the quotation lines below. Prior version is preserved as superseded and requires fresh approval.',
  }

  return {
    state: {
      ...state,
      stage: 'quote_review',
      quotations: [...supersededQuotations, revisedQuotation],
      approvedVersion: null,
      approvalConfirmed: false,
      announcement: `Quotation revised to Version ${nextVersion} (synthetic example). Previous Version ${current.version} is preserved as superseded; fresh approval is required before service can commence.`,
    },
    error: null,
  }
}

export function approveActiveQuotation(
  state: LifecycleState,
  confirmed: boolean,
): { state: LifecycleState; error: string | null } {
  if (!confirmed) {
    return {
      state,
      error:
        'Confirm that you reviewed the active itemized quotation before unlocking simulated service commencement.',
    }
  }

  const active = getActiveQuotation(state)
  const updatedQuotations: SyntheticQuotation[] = state.quotations.map((q) =>
    q.version === active.version ? { ...q, status: 'approved' } : q,
  )

  return {
    state: {
      ...state,
      stage: 'service_started',
      quotations: updatedQuotations,
      approvedVersion: active.version,
      approvalConfirmed: true,
      announcement: `Active Quotation Version ${active.version} approved. Moved to Stage 6 of 6: Service commencement — simulated confirmation.`,
    },
    error: null,
  }
}

export function formatSyntheticBdt(amount: number): string {
  return `৳ ${amount.toLocaleString('en-US')}`
}
