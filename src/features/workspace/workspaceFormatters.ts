import type { StatusTone } from '../../design-system/tokens.ts'
import type {
  QuoteStatusValue,
  RequestStatusValue,
  VehicleTypeValue,
} from '../app-data/roadixApi.ts'

export function formatRequestStatusLabel(status: RequestStatusValue): string {
  switch (status) {
    case 'requested':
      return 'Open request'
    case 'assigned':
      return 'Mechanic assigned'
    case 'en_route':
      return 'Mechanic en route'
    case 'arrived':
      return 'Arrived on site'
    case 'diagnosing':
      return 'Diagnosing issue'
    case 'quote_pending':
      return 'Quote awaiting approval'
    case 'quote_approved':
      return 'Quote approved'
    case 'servicing':
      return 'Repair in progress'
    case 'completed':
      return 'Completed'
    case 'cancelled':
      return 'Cancelled'
    case 'escalated_towing':
      return 'Escalated to towing'
  }
}

export function getRequestStatusTone(status: RequestStatusValue): StatusTone {
  switch (status) {
    case 'completed':
    case 'quote_approved':
      return 'ready'
    case 'quote_pending':
    case 'diagnosing':
    case 'servicing':
      return 'prototype'
    case 'cancelled':
    case 'escalated_towing':
      return 'emergency'
    case 'assigned':
    case 'en_route':
    case 'arrived':
      return 'info'
    default:
      return 'neutral'
  }
}

export function formatQuoteStatusLabel(status: QuoteStatusValue): string {
  switch (status) {
    case 'active':
      return 'Active quote'
    case 'approved':
      return 'Approved'
    case 'revision_requested':
      return 'Revision requested'
    case 'superseded':
      return 'Superseded'
  }
}

export function getQuoteStatusTone(status: QuoteStatusValue): StatusTone {
  switch (status) {
    case 'approved':
      return 'ready'
    case 'active':
      return 'info'
    case 'revision_requested':
      return 'emergency'
    case 'superseded':
      return 'neutral'
  }
}

export function formatVehicleTypeLabel(value: VehicleTypeValue): string {
  switch (value) {
    case 'passenger_car':
      return 'Passenger Car'
    case 'motorcycle':
      return 'Motorcycle'
    case 'light_commercial_vehicle':
      return 'Light Commercial'
  }
}

export function formatBdtAmount(amount: number, currency = 'BDT'): string {
  return `${currency} ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}

export function formatTimestampShort(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
