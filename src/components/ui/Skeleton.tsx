export function SkeletonBlock({ className = 'h-24 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`roadix-skeleton rounded-2xl bg-border-subtle/70 ${className}`}
    />
  )
}

export function WorkspaceSkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading workspace records" className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border-subtle bg-surface p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <SkeletonBlock className="h-5 w-48 rounded-lg" />
            <SkeletonBlock className="h-6 w-24 rounded-full" />
          </div>
          <SkeletonBlock className="mt-3 h-4 w-3/4 rounded-lg" />
          <SkeletonBlock className="mt-2 h-4 w-1/2 rounded-lg" />
        </div>
      ))}
    </div>
  )
}
