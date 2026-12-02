import { getSupabaseClient } from '../../lib/supabase/client.ts'
import type {
  AppRole,
  MechanicVerificationStatus,
} from '../auth/types.ts'

export type VehicleTypeValue =
  | 'passenger_car'
  | 'motorcycle'
  | 'light_commercial_vehicle'

export type RequestStatusValue =
  | 'requested'
  | 'assigned'
  | 'en_route'
  | 'arrived'
  | 'diagnosing'
  | 'quote_pending'
  | 'quote_approved'
  | 'servicing'
  | 'completed'
  | 'cancelled'
  | 'escalated_towing'

export type QuoteStatusValue =
  | 'active'
  | 'superseded'
  | 'approved'
  | 'revision_requested'

export interface ServiceCategoryRow {
  id: string
  label: string
  description: string
  color_token: string
  is_active: boolean
  sort_order: number
}

export interface VehicleRow {
  id: string
  owner_id: string
  vehicle_type: VehicleTypeValue
  make: string
  model: string
  year: number | null
  license_plate: string
  color: string | null
  is_primary: boolean
  created_at: string
  updated_at: string
}

export interface ProfileSummary {
  id: string
  email: string | null
  full_name: string
  phone: string | null
  avatar_url?: string | null
  role: AppRole
  requested_role: 'motorist' | 'mechanic'
  created_at: string
}

export interface MechanicSummary {
  user_id: string
  workshop_name: string | null
  verification_status: MechanicVerificationStatus
  is_online: boolean
  vehicle_specializations: string[]
  service_categories: string[]
  rejection_reason: string | null
  reviewed_at: string | null
}

export interface QuoteLineItem {
  label: string
  amount: number
}

export interface DiagnosticQuoteRow {
  id: string
  request_id: string
  mechanic_id: string
  version: number
  status: QuoteStatusValue
  currency: string
  line_items: QuoteLineItem[]
  labor_total: number
  parts_total: number
  service_fee: number
  total_amount: number
  mechanic_notes: string | null
  revision_note: string | null
  approved_by: string | null
  approved_at: string | null
  created_at: string
}

export interface ServiceRequestRow {
  id: string
  motorist_id: string
  vehicle_id: string | null
  assigned_mechanic_id: string | null
  category_id: string
  vehicle_type: VehicleTypeValue
  status: RequestStatusValue
  location_description: string
  landmark_notes: string | null
  issue_notes: string | null
  cancellation_reason: string | null
  created_at: string
  updated_at: string
  completed_at: string | null
  cancelled_at: string | null
  motoristProfile?: ProfileSummary | null
  mechanicProfile?: ProfileSummary | null
  mechanicDetails?: MechanicSummary | null
  quotes?: DiagnosticQuoteRow[]
}

export interface NotificationRow {
  id: string
  recipient_id: string
  request_id: string | null
  kind: string
  title: string
  body: string
  is_read: boolean
  created_at: string
}

export interface AdminOverviewStats {
  totalUsers: number
  motoristCount: number
  verifiedMechanicCount: number
  pendingMechanicCount: number
  openRequestCount: number
  activeRequestCount: number
  completedRequestCount: number
  auditLogCount: number
}

export interface MechanicApplicationRow extends MechanicSummary {
  id: string
  created_at: string
  profile: ProfileSummary | null
}

export interface AuditLogRow {
  id: string
  actor_id: string
  action: string
  target_type: string
  target_id: string | null
  reason: string | null
  metadata: Record<string, unknown>
  created_at: string
  actorName?: string | null
}

function uniqueNonNull(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((v): v is string => Boolean(v))))
}

async function fetchProfilesMap(
  userIds: string[],
): Promise<Map<string, ProfileSummary>> {
  const map = new Map<string, ProfileSummary>()
  if (userIds.length === 0) return map

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, email, full_name, phone, avatar_url, role, requested_role, created_at',
    )
    .in('id', userIds)
    .returns<ProfileSummary[]>()

  if (error) {
    throw new Error(error.message)
  }

  for (const row of data ?? []) {
    map.set(row.id, row)
  }
  return map
}

async function fetchMechanicsMap(
  userIds: string[],
): Promise<Map<string, MechanicSummary>> {
  const map = new Map<string, MechanicSummary>()
  if (userIds.length === 0) return map

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('mechanic_profiles')
    .select(
      'user_id, workshop_name, verification_status, is_online, vehicle_specializations, service_categories, rejection_reason, reviewed_at',
    )
    .in('user_id', userIds)
    .returns<MechanicSummary[]>()

  if (error) {
    throw new Error(error.message)
  }

  for (const row of data ?? []) {
    map.set(row.user_id, row)
  }
  return map
}

async function hydrateRequests(
  rawRequests: ServiceRequestRow[],
): Promise<ServiceRequestRow[]> {
  if (rawRequests.length === 0) return []

  const userIds = uniqueNonNull(
    rawRequests.flatMap((r) => [r.motorist_id, r.assigned_mechanic_id]),
  )
  const mechanicIds = uniqueNonNull(
    rawRequests.map((r) => r.assigned_mechanic_id),
  )
  const requestIds = rawRequests.map((r) => r.id)

  const [profilesMap, mechanicsMap, quotes] = await Promise.all([
    fetchProfilesMap(userIds),
    fetchMechanicsMap(mechanicIds),
    listQuotesForRequests(requestIds),
  ])

  const quotesByReq = new Map<string, DiagnosticQuoteRow[]>()
  for (const q of quotes) {
    const existing = quotesByReq.get(q.request_id) ?? []
    existing.push(q)
    quotesByReq.set(q.request_id, existing)
  }

  return rawRequests.map((req) => ({
    ...req,
    motoristProfile: profilesMap.get(req.motorist_id) ?? null,
    mechanicProfile: req.assigned_mechanic_id
      ? (profilesMap.get(req.assigned_mechanic_id) ?? null)
      : null,
    mechanicDetails: req.assigned_mechanic_id
      ? (mechanicsMap.get(req.assigned_mechanic_id) ?? null)
      : null,
    quotes: (quotesByReq.get(req.id) ?? []).sort((a, b) => b.version - a.version),
  }))
}

export async function listServiceCategories(): Promise<ServiceCategoryRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_categories')
    .select('id, label, description, color_token, is_active, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .returns<ServiceCategoryRow[]>()

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function listMyVehicles(ownerId: string): Promise<VehicleRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('owner_id', ownerId)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: false })
    .returns<VehicleRow[]>()

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createVehicle(input: {
  ownerId: string
  vehicleType: VehicleTypeValue
  make: string
  model: string
  year: number | null
  licensePlate: string
  color: string | null
  isPrimary: boolean
}): Promise<VehicleRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('vehicles')
    .insert({
      owner_id: input.ownerId,
      vehicle_type: input.vehicleType,
      make: input.make.trim(),
      model: input.model.trim(),
      year: input.year,
      license_plate: input.licensePlate.trim().toUpperCase(),
      color: input.color?.trim() || null,
      is_primary: input.isPrimary,
    })
    .select('*')
    .single<VehicleRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Could not save vehicle.')
  }
  return data
}

export async function setPrimaryVehicle(vehicleId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('vehicles')
    .update({ is_primary: true })
    .eq('id', vehicleId)

  if (error) throw new Error(error.message)
}

export async function deleteVehicle(vehicleId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('vehicles').delete().eq('id', vehicleId)
  if (error) throw new Error(error.message)
}

export async function listQuotesForRequests(
  requestIds: string[],
): Promise<DiagnosticQuoteRow[]> {
  if (requestIds.length === 0) return []
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('diagnostic_quotes')
    .select('*')
    .in('request_id', requestIds)
    .order('version', { ascending: false })
    .returns<DiagnosticQuoteRow[]>()

  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => ({
    ...row,
    labor_total: Number(row.labor_total),
    parts_total: Number(row.parts_total),
    service_fee: Number(row.service_fee),
    total_amount: Number(row.total_amount),
    line_items: Array.isArray(row.line_items) ? row.line_items : [],
  }))
}

export async function listMyRequests(
  motoristId: string,
): Promise<ServiceRequestRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('motorist_id', motoristId)
    .order('created_at', { ascending: false })
    .returns<ServiceRequestRow[]>()

  if (error) throw new Error(error.message)
  return hydrateRequests(data ?? [])
}

export async function createServiceRequest(input: {
  motoristId: string
  vehicleId: string | null
  categoryId: string
  vehicleType: VehicleTypeValue
  locationDescription: string
  landmarkNotes: string | null
  issueNotes: string | null
}): Promise<ServiceRequestRow> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_requests')
    .insert({
      motorist_id: input.motoristId,
      vehicle_id: input.vehicleId,
      category_id: input.categoryId,
      vehicle_type: input.vehicleType,
      location_description: input.locationDescription.trim(),
      landmark_notes: input.landmarkNotes?.trim() || null,
      issue_notes: input.issueNotes?.trim() || null,
    })
    .select('*')
    .single<ServiceRequestRow>()

  if (error || !data) {
    throw new Error(error?.message ?? 'Could not submit service request.')
  }
  return data
}

export async function motoristRespondToQuote(input: {
  quoteId: string
  action: 'approve' | 'request_revision'
  revisionNote?: string
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('motorist_respond_to_quote', {
    p_quote_id: input.quoteId,
    p_action: input.action,
    p_revision_note: input.revisionNote?.trim() || null,
  })
  if (error) throw new Error(error.message)
}

export async function motoristCancelRequest(input: {
  requestId: string
  reason?: string
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('motorist_cancel_request', {
    p_request_id: input.requestId,
    p_reason: input.reason?.trim() || null,
  })
  if (error) throw new Error(error.message)
}

export async function updateMyProfile(input: {
  userId: string
  fullName: string
  phone: string | null
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName.trim(),
      phone: input.phone?.trim() || null,
    })
    .eq('id', input.userId)
  if (error) throw new Error(error.message)
}

export async function listOpenRequestsForMechanic(): Promise<
  ServiceRequestRow[]
> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('status', 'requested')
    .is('assigned_mechanic_id', null)
    .order('created_at', { ascending: false })
    .returns<ServiceRequestRow[]>()

  if (error) throw new Error(error.message)
  return hydrateRequests(data ?? [])
}

export async function listMyAssignedRequests(
  mechanicId: string,
): Promise<ServiceRequestRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('assigned_mechanic_id', mechanicId)
    .order('updated_at', { ascending: false })
    .returns<ServiceRequestRow[]>()

  if (error) throw new Error(error.message)
  return hydrateRequests(data ?? [])
}

export async function toggleMechanicOnline(
  userId: string,
  nextOnline: boolean,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('mechanic_profiles')
    .update({ is_online: nextOnline })
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}

export async function updateMyMechanicProfile(input: {
  userId: string
  workshopName: string
  vehicleSpecializations: string[]
  serviceCategories: string[]
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('mechanic_profiles')
    .update({
      workshop_name: input.workshopName.trim() || null,
      vehicle_specializations: input.vehicleSpecializations,
      service_categories: input.serviceCategories,
    })
    .eq('user_id', input.userId)

  if (error) throw new Error(error.message)
}

export async function mechanicAcceptRequest(requestId: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('mechanic_accept_request', {
    p_request_id: requestId,
  })
  if (error) throw new Error(error.message)
}

export async function mechanicDeclineRequest(
  requestId: string,
  reason?: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('mechanic_decline_request', {
    p_request_id: requestId,
    p_reason: reason?.trim() || null,
  })
  if (error) throw new Error(error.message)
}

export async function mechanicUpdateRequestStatus(
  requestId: string,
  nextStatus: RequestStatusValue,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('mechanic_update_request_status', {
    p_request_id: requestId,
    p_next_status: nextStatus,
  })
  if (error) throw new Error(error.message)
}

export async function mechanicSubmitQuote(input: {
  requestId: string
  lineItems: QuoteLineItem[]
  laborTotal: number
  partsTotal: number
  serviceFee: number
  notes: string | null
}): Promise<string> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('mechanic_submit_quote', {
    p_request_id: input.requestId,
    p_line_items: input.lineItems,
    p_labor_total: input.laborTotal,
    p_parts_total: input.partsTotal,
    p_service_fee: input.serviceFee,
    p_notes: input.notes?.trim() || null,
  })
  if (error) throw new Error(error.message)
  return String(data)
}

export async function listMyNotifications(
  recipientId: string,
): Promise<NotificationRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', recipientId)
    .order('created_at', { ascending: false })
    .limit(20)
    .returns<NotificationRow[]>()

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function markNotificationRead(
  notificationId: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
  if (error) throw new Error(error.message)
}

export async function markAllNotificationsRead(
  recipientId: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', recipientId)
    .eq('is_read', false)
  if (error) throw new Error(error.message)
}

export async function adminGetOverviewStats(): Promise<AdminOverviewStats> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('admin_get_overview_stats')
  if (error || !data) {
    throw new Error(error?.message ?? 'Could not load operations statistics.')
  }
  return data as AdminOverviewStats
}

export async function adminListMechanicApplications(): Promise<
  MechanicApplicationRow[]
> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('mechanic_profiles')
    .select(
      'id, user_id, workshop_name, vehicle_specializations, service_categories, verification_status, is_online, reviewed_at, rejection_reason, created_at',
    )
    .order('created_at', { ascending: false })
    .returns<Array<Omit<MechanicApplicationRow, 'profile'>>>()

  if (error) throw new Error(error.message)
  const rows = data ?? []
  const profilesMap = await fetchProfilesMap(rows.map((r) => r.user_id))

  return rows.map((row) => ({
    ...row,
    profile: profilesMap.get(row.user_id) ?? null,
  }))
}

export async function adminReviewMechanic(input: {
  mechanicUserId: string
  decision: 'verified' | 'rejected'
  reason?: string
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('admin_review_mechanic', {
    p_mechanic_user_id: input.mechanicUserId,
    p_decision: input.decision,
    p_reason: input.reason?.trim() || null,
  })
  if (error) throw new Error(error.message)
}

export async function adminListProfiles(): Promise<ProfileSummary[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, email, full_name, phone, avatar_url, role, requested_role, created_at',
    )
    .order('created_at', { ascending: false })
    .returns<ProfileSummary[]>()

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function adminListAllRequests(): Promise<ServiceRequestRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .returns<ServiceRequestRow[]>()

  if (error) throw new Error(error.message)
  return hydrateRequests(data ?? [])
}

export async function adminReassignRequest(input: {
  requestId: string
  mechanicUserId: string
  reason: string
}): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.rpc('admin_reassign_request', {
    p_request_id: input.requestId,
    p_mechanic_user_id: input.mechanicUserId,
    p_reason: input.reason.trim(),
  })
  if (error) throw new Error(error.message)
}

export async function adminListAuditLogs(): Promise<AuditLogRow[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
    .returns<AuditLogRow[]>()

  if (error) throw new Error(error.message)
  const rows = data ?? []
  const actorMap = await fetchProfilesMap(uniqueNonNull(rows.map((r) => r.actor_id)))
  return rows.map((row) => ({
    ...row,
    actorName: actorMap.get(row.actor_id)?.full_name ?? row.actor_id,
  }))
}
