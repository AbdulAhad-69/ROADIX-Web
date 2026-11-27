import {
  SERVICE_CATEGORY_STYLES,
  type ServiceCategoryTokenKey,
} from '../../design-system/tokens.ts'
import { ServiceCategoryIcon } from './Icons.tsx'

export interface CategoryBadgeProps {
  category: ServiceCategoryTokenKey
  label: string
  className?: string
}

export function CategoryBadge({
  category,
  label,
  className = '',
}: CategoryBadgeProps) {
  const style = SERVICE_CATEGORY_STYLES[category]

  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
        style.badgeClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ServiceCategoryIcon category={category} className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  )
}

export function CategoryIconTile({
  category,
  className = '',
}: {
  category: ServiceCategoryTokenKey
  className?: string
}) {
  const style = SERVICE_CATEGORY_STYLES[category]

  return (
    <span
      className={[
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
        style.iconBoxClasses,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ServiceCategoryIcon category={category} className="h-5 w-5" />
    </span>
  )
}
