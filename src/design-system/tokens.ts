export const BRAND_TOKENS = {
  porcelain: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  chassis: '#0F172A',
  chassisSoft: '#1E293B',
  inkMuted: '#475569',
  inkSubtle: '#64748B',
  crimson: '#DC2626',
  crimsonHover: '#B91C1C',
} as const

export const TYPOGRAPHY_TOKENS = {
  display: 'Plus Jakarta Sans Variable',
  body: 'Inter Variable',
} as const

export type ServiceCategoryTokenKey =
  | 'battery_electrical'
  | 'puncture'
  | 'overheating_engine'
  | 'fuel'
  | 'towing'
  | 'other'

export interface ServiceCategoryStyle {
  key: ServiceCategoryTokenKey
  name: string
  hex: string
  badgeClasses: string
  iconBoxClasses: string
  selectedCardClasses: string
  selectedPillClasses: string
}

export const SERVICE_CATEGORY_STYLES: Record<
  ServiceCategoryTokenKey,
  ServiceCategoryStyle
> = {
  battery_electrical: {
    key: 'battery_electrical',
    name: 'Amber',
    hex: '#D97706',
    badgeClasses:
      'border-cat-battery-border bg-cat-battery-soft text-cat-battery-ink',
    iconBoxClasses:
      'border-cat-battery-border bg-cat-battery-soft text-cat-battery',
    selectedCardClasses:
      'border-cat-battery bg-cat-battery-soft/80 ring-1 ring-cat-battery',
    selectedPillClasses: 'bg-cat-battery text-white',
  },
  puncture: {
    key: 'puncture',
    name: 'Cobalt',
    hex: '#2563EB',
    badgeClasses: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
    iconBoxClasses: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire',
    selectedCardClasses:
      'border-cat-tire bg-cat-tire-soft/80 ring-1 ring-cat-tire',
    selectedPillClasses: 'bg-cat-tire text-white',
  },
  overheating_engine: {
    key: 'overheating_engine',
    name: 'Crimson',
    hex: '#DC2626',
    badgeClasses:
      'border-cat-engine-border bg-cat-engine-soft text-cat-engine-ink',
    iconBoxClasses:
      'border-cat-engine-border bg-cat-engine-soft text-cat-engine',
    selectedCardClasses:
      'border-cat-engine bg-cat-engine-soft/80 ring-1 ring-cat-engine',
    selectedPillClasses: 'bg-cat-engine text-white',
  },
  fuel: {
    key: 'fuel',
    name: 'Emerald',
    hex: '#059669',
    badgeClasses: 'border-cat-fuel-border bg-cat-fuel-soft text-cat-fuel-ink',
    iconBoxClasses: 'border-cat-fuel-border bg-cat-fuel-soft text-cat-fuel',
    selectedCardClasses:
      'border-cat-fuel bg-cat-fuel-soft/80 ring-1 ring-cat-fuel',
    selectedPillClasses: 'bg-cat-fuel text-white',
  },
  towing: {
    key: 'towing',
    name: 'Indigo',
    hex: '#4F46E5',
    badgeClasses:
      'border-cat-towing-border bg-cat-towing-soft text-cat-towing-ink',
    iconBoxClasses:
      'border-cat-towing-border bg-cat-towing-soft text-cat-towing',
    selectedCardClasses:
      'border-cat-towing bg-cat-towing-soft/80 ring-1 ring-cat-towing',
    selectedPillClasses: 'bg-cat-towing text-white',
  },
  other: {
    key: 'other',
    name: 'Teal',
    hex: '#0D9488',
    badgeClasses:
      'border-cat-other-border bg-cat-other-soft text-cat-other-ink',
    iconBoxClasses: 'border-cat-other-border bg-cat-other-soft text-cat-other',
    selectedCardClasses:
      'border-cat-other bg-cat-other-soft/80 ring-1 ring-cat-other',
    selectedPillClasses: 'bg-cat-other text-white',
  },
}

export type StatusTone =
  | 'neutral'
  | 'dark'
  | 'prototype'
  | 'emergency'
  | 'ready'
  | 'info'

export const STATUS_TONE_CLASSES: Record<
  StatusTone,
  { container: string; dot: string }
> = {
  neutral: {
    container: 'border-border-subtle bg-surface-subtle text-chassis-soft',
    dot: 'bg-ink-subtle',
  },
  dark: {
    container: 'border-slate-700 bg-chassis-soft text-slate-200',
    dot: 'bg-[#34D399]',
  },
  prototype: {
    container:
      'border-cat-battery-border bg-cat-battery-soft text-cat-battery-ink',
    dot: 'bg-cat-battery',
  },
  emergency: {
    container: 'border-crimson-border bg-crimson-soft text-crimson-hover',
    dot: 'bg-crimson',
  },
  ready: {
    container: 'border-cat-fuel-border bg-cat-fuel-soft text-cat-fuel-ink',
    dot: 'bg-cat-fuel',
  },
  info: {
    container: 'border-cat-tire-border bg-cat-tire-soft text-cat-tire-ink',
    dot: 'bg-cat-tire',
  },
}
