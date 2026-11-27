import type { ReactNode, Ref } from 'react'

export interface SectionHeaderProps {
  id?: string
  title: string
  description?: string
  as?: 'h1' | 'h2' | 'h3'
  trailing?: ReactNode
  headingRef?: Ref<HTMLHeadingElement>
  tabIndex?: number
  className?: string
}

export function SectionHeader({
  id,
  title,
  description,
  as = 'h2',
  trailing,
  headingRef,
  tabIndex,
  className = '',
}: SectionHeaderProps) {
  const HeadingTag = as

  const sizeClass =
    as === 'h1'
      ? 'text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-[2rem] sm:leading-[1.16]'
      : as === 'h2'
        ? 'text-xl font-bold tracking-[-0.025em] text-chassis sm:text-2xl'
        : 'text-base font-bold tracking-[-0.015em] text-chassis'

  return (
    <div
      className={[
        'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="min-w-0 max-w-[65ch]">
        <HeadingTag
          className={sizeClass}
          id={id}
          ref={headingRef}
          tabIndex={tabIndex}
        >
          {title}
        </HeadingTag>
        {description && (
          <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  )
}
