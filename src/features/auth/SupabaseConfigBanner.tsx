import type { SupabaseConfigStatus } from '../../lib/supabase/client.ts'
import { AlertTriangleIcon } from '../../components/ui/index.ts'

export function SupabaseConfigBanner({
  configStatus,
}: {
  configStatus: SupabaseConfigStatus
}) {
  if (configStatus.configured) {
    return null
  }

  return (
    <aside
      aria-label="ROADIX Web backend configuration notice"
      className="rounded-2xl border border-cat-battery-border bg-cat-battery-soft p-4 text-sm text-chassis"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cat-battery-border bg-white text-cat-battery-ink">
          <AlertTriangleIcon className="h-4 w-4" />
        </span>
        <div className="space-y-1.5">
          <p className="font-display text-sm font-bold text-cat-battery-ink">
            Independent ROADIX Web Supabase project not configured
          </p>
          <p className="text-xs leading-5 text-chassis-soft">
            Authentication will not simulate fake sessions. To enable live
            sign-in and persistent accounts, provision an independent ROADIX Web
            Supabase project (separate from ROADIX Mobile) and configure{' '}
            <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] font-semibold">
              {configStatus.missingKeys.join(' & ')}
            </code>{' '}
            in <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">.env</code>.
          </p>
        </div>
      </div>
    </aside>
  )
}
