import { useState } from 'react'

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'RX'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function UserAvatar({
  fullName,
  avatarUrl,
  size = 'md',
}: {
  fullName: string
  avatarUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
}) {
  const [imgFailed, setImgFailed] = useState(false)

  const sizeClasses =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]'
      : size === 'lg'
        ? 'h-12 w-12 text-sm'
        : 'h-9 w-9 text-xs'

  if (avatarUrl && !imgFailed) {
    return (
      <img
        alt={fullName}
        className={`${sizeClasses} shrink-0 rounded-full border border-border-strong object-cover`}
        onError={() => setImgFailed(true)}
        referrerPolicy="no-referrer"
        src={avatarUrl}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClasses} inline-flex shrink-0 items-center justify-center rounded-full bg-chassis font-display font-bold tracking-tight text-white`}
    >
      {getInitials(fullName)}
    </span>
  )
}
