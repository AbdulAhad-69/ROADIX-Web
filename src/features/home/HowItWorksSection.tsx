import { StatusBadge } from '../../components/ui/index.ts'

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Report without login friction',
    detail:
      'Choose your vehicle class, breakdown category, and incident location in a guest request flow designed for roadside stress.',
    pillClasses: 'bg-crimson text-white',
    ringClasses: 'border-crimson/40',
  },
  {
    step: '02',
    title: 'Match eligible nearby responder',
    detail:
      'Planned dispatch filters for verified, on-duty, qualified mechanics near the breakdown site—with clear status visibility at every step.',
    pillClasses: 'bg-cat-tire text-white',
    ringClasses: 'border-cat-tire/40',
  },
  {
    step: '03',
    title: 'Inspect & receive itemized quote',
    detail:
      'Once the technician assesses the vehicle, diagnostic inspection, labor, and replacement parts are presented clearly before work begins.',
    pillClasses: 'bg-[#FBBF24] text-chassis',
    ringClasses: 'border-[#FBBF24]/40',
  },
  {
    step: '04',
    title: 'Approve before repair unlocks',
    detail:
      'Repair work cannot start until you explicitly approve the active quote. Any quote revision automatically requires fresh approval.',
    pillClasses: 'bg-[#34D399] text-chassis',
    ringClasses: 'border-[#34D399]/40',
  },
] as const

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-chassis py-16 text-porcelain sm:py-22"
      id="how-it-works"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[60ch]">
            <h2
              className="font-display text-2xl font-extrabold tracking-[-0.03em] text-porcelain sm:text-3xl lg:text-[2.25rem]"
              id="how-it-works-heading"
            >
              How ROADIX turns a breakdown into a controlled rescue
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
              Every stage enforces accountability—from zero-login emergency
              entry to explicit quote approval—without guessing availability or
              hiding costs.
            </p>
          </div>

          <StatusBadge className="self-start md:self-auto" tone="dark">
            Planned end-to-end flow
          </StatusBadge>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-7">
          {WORKFLOW_STAGES.map((stage) => (
            <li
              key={stage.step}
              className={[
                'flex flex-col justify-between rounded-3xl border bg-chassis-soft/80 p-6',
                stage.ringClasses,
              ].join(' ')}
            >
              <div>
                <span
                  className={[
                    'inline-flex h-9 w-9 items-center justify-center rounded-xl font-display text-xs font-extrabold tabular-nums',
                    stage.pillClasses,
                  ].join(' ')}
                >
                  {stage.step}
                </span>
                <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-porcelain">
                  {stage.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-slate-300">
                  {stage.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
