import type { SVGProps } from 'react'
import type { ServiceCategoryTokenKey } from '../../design-system/tokens.ts'
import type { VehicleTypeId } from '../../features/motorist-intake/types.ts'

export type IconProps = SVGProps<SVGSVGElement>

function BaseIcon({ children, className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.75}
      viewBox="0 0 24 24"
      {...props}
    >
      {children}
    </svg>
  )
}

export function CarIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 16v2.5a1 1 0 0 0 1 1h1.5a1 1 0 0 0 1-1V17h7v1.5a1 1 0 0 0 1 1H18a1 1 0 0 0 1-1V16" />
      <path d="M3.5 14.5 5 9.5A2 2 0 0 1 6.9 8h10.2A2 2 0 0 1 19 9.5l1.5 5v1.5H3.5v-1.5Z" />
      <circle cx="7" cy="13" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="17" cy="13" r="0.9" fill="currentColor" stroke="none" />
    </BaseIcon>
  )
}

export function MotorcycleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="6.5" cy="16.5" r="3" />
      <circle cx="17.5" cy="16.5" r="3" />
      <path d="M9.5 16.5h3.2l2.6-5.5h2.2" />
      <path d="M13 8h2.5l2 8.5" />
      <path d="M6.5 16.5 10 11h3.5" />
    </BaseIcon>
  )
}

export function CommercialVanIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 7h11v9H3V7Z" />
      <path d="M14 10h4.2l2.8 3v3h-7v-6Z" />
      <circle cx="7.5" cy="17.5" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </BaseIcon>
  )
}

export function BatteryIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect height="11" rx="2" width="18" x="3" y="8" />
      <path d="M7 8V6h2v2M15 8V6h2v2" />
      <path d="m12.8 10.5-2.3 3h2.8l-2.1 3" />
    </BaseIcon>
  )
}

export function TireIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5" />
    </BaseIcon>
  )
}

export function EngineIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4.5v2.5M9 4.5h6" />
      <path d="M6 10h2l1.5-2h5.5l1.5 2H19a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 19 17h-2.5l-1.5 1.5H9.5L8 17H6a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 6 10Z" />
      <path d="M3 11.5v4M12 11.5v2.2m0 2.1h.01" />
    </BaseIcon>
  )
}

export function FuelIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 19.5h10M6 19.5v-13a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v13" />
      <path d="M8.5 8.5h3v3h-3z" />
      <path d="M14 9.5h1.5a2 2 0 0 1 2 2V15a1.5 1.5 0 0 0 3 0V9.5l-2-2" />
    </BaseIcon>
  )
}

export function TowingIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 15.5h11.5v-3.5H19l2 2.5v1h-1.5" />
      <path d="M4.5 12 12 7.5v8" />
      <path d="M12 7.5 14.5 9" />
      <circle cx="7" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
    </BaseIcon>
  )
}

export function WrenchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-4.8 4.8a1.6 1.6 0 1 0 2.3 2.3l4.8-4.8a4 4 0 0 0 5.4-5.4l-2.1 2.1-2.3-2.3 2.1-2.1Z" />
    </BaseIcon>
  )
}

export function LocationPinIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 20.5s6-5.4 6-10.5a6 6 0 1 0-12 0c0 5.1 6 10.5 6 10.5Z" />
      <circle cx="12" cy="10" r="2.2" />
    </BaseIcon>
  )
}

export function PhoneAlertIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6.5 4.5h3l1.3 3.6-1.9 1.3a11.5 11.5 0 0 0 5.7 5.7l1.3-1.9 3.6 1.3v3a1.8 1.8 0 0 1-2 1.8A14.5 14.5 0 0 1 4.7 6.5a1.8 1.8 0 0 1 1.8-2Z" />
      <path d="M16.5 4.5v3.2m0 2.1h.01" />
    </BaseIcon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </BaseIcon>
  )
}

export function AlertTriangleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10.4 4.3 3.3 16.7a1.8 1.8 0 0 0 1.6 2.7h14.2a1.8 1.8 0 0 0 1.6-2.7L13.6 4.3a1.8 1.8 0 0 0-3.2 0Z" />
      <path d="M12 9.5v4m0 2.7h.01" />
    </BaseIcon>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" />
    </BaseIcon>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M19 12H5m5.5-5.5L5 12l5.5 5.5" />
    </BaseIcon>
  )
}

export function ShieldCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3.5 5 6.3v5.4c0 4.5 3 8.1 7 9.3 4-1.2 7-4.8 7-9.3V6.3L12 3.5Z" />
      <path d="m9.2 12.2 1.9 1.9 3.8-4" />
    </BaseIcon>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </BaseIcon>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </BaseIcon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </BaseIcon>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
    </BaseIcon>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect height="9" rx="2" width="14" x="5" y="11" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </BaseIcon>
  )
}

export function EyeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
    </BaseIcon>
  )
}

export function EyeOffIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16.8 16.8 0 0 1-3.3 3.9" />
      <path d="M6.5 8.1A16.5 16.5 0 0 0 2.5 12s3.5 6 9.5 6c1.5 0 2.9-.3 4.1-.8" />
    </BaseIcon>
  )
}

export function LogOutIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h3" />
      <path d="M16 16l4-4-4-4M9.5 12H20" />
    </BaseIcon>
  )
}

export function LayoutGridIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect height="7" rx="1.5" width="7" x="3.5" y="3.5" />
      <rect height="7" rx="1.5" width="7" x="13.5" y="3.5" />
      <rect height="7" rx="1.5" width="7" x="3.5" y="13.5" />
      <rect height="7" rx="1.5" width="7" x="13.5" y="13.5" />
    </BaseIcon>
  )
}

export function ClipboardListIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect height="15" rx="2" width="14" x="5" y="5" />
      <path d="M9 5V3.5h6V5" />
      <path d="M9 10.5h6M9 14.5h4" />
    </BaseIcon>
  )
}

export function UsersIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="16.5" cy="9.5" r="2.2" />
      <path d="M16.5 14a4.5 4.5 0 0 1 4 4.8" />
    </BaseIcon>
  )
}

export function BadgeCheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3l2.2 1.8 2.8-.2.9 2.7 2.5 1.3-.9 2.7.9 2.7-2.5 1.3-.9 2.7-2.8-.2L12 19.6 9.8 17.8l-2.8.2-.9-2.7L3.6 14l.9-2.7-.9-2.7 2.5-1.3.9-2.7 2.8.2L12 3Z" />
      <path d="m9.5 11.5 1.8 1.8 3.5-3.6" />
    </BaseIcon>
  )
}

export function ActivityIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 12h4l2.2-6 4 12 2.4-6H21" />
    </BaseIcon>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18" />
    </BaseIcon>
  )
}

export function ServiceCategoryIcon({
  category,
  className,
}: {
  category: ServiceCategoryTokenKey
  className?: string
}) {
  switch (category) {
    case 'battery_electrical':
      return <BatteryIcon className={className} />
    case 'puncture':
      return <TireIcon className={className} />
    case 'overheating_engine':
      return <EngineIcon className={className} />
    case 'fuel':
      return <FuelIcon className={className} />
    case 'towing':
      return <TowingIcon className={className} />
    case 'other':
      return <WrenchIcon className={className} />
  }
}

export function VehicleTypeIcon({
  vehicleType,
  className,
}: {
  vehicleType: VehicleTypeId
  className?: string
}) {
  switch (vehicleType) {
    case 'passenger_car':
      return <CarIcon className={className} />
    case 'motorcycle':
      return <MotorcycleIcon className={className} />
    case 'light_commercial_vehicle':
      return <CommercialVanIcon className={className} />
  }
}
