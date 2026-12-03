import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQ_ITEMS = [
  {
    id: 'verification',
    question: 'How does ROADIX verify mechanics before they can accept dispatches?',
    answer:
      'Anyone submitting mechanic onboarding starts as a pending candidate with dispatch locked inside PostgreSQL. Only an Operations Administrator can promote a candidate to verified status via admin_review_mechanic(), after which the technician can toggle On-Duty availability and accept requests.',
  },
  {
    id: 'quote-gate',
    question: 'Why cannot repair begin before I approve a quotation?',
    answer:
      'ROADIX requires upfront price clarity. PostgreSQL workflow RPCs block advancing a request from quote_pending into servicing until the motorist explicitly approves the active itemized quotation version.',
  },
  {
    id: 'quote-revisions',
    question: 'What happens if I disagree with a mechanic quotation?',
    answer:
      'You can submit a revision request with written notes inside your active request card. The previous quotation becomes superseded (and remains visible and immutable in the request ledger), and only the latest active version can be approved.',
  },
  {
    id: 'auth-methods',
    question: 'Which sign-in methods are supported on ROADIX Web?',
    answer:
      'ROADIX Web supports Email/Password accounts (including verification and password reset) alongside Google, GitHub, and Facebook PKCE OAuth flows via /auth/callback. Live availability of social buttons reflects your ROADIX-Web Supabase Auth provider settings.',
  },
  {
    id: 'emergency-999',
    question: 'When should I call 999 instead of creating a ROADIX request?',
    answer:
      'ROADIX assists with non-life-threatening mechanical breakdowns, battery jump-starts, punctures, fuel delivery, and towing. For traffic collisions with injury, fire, crime, or medical emergencies in Bangladesh, dial 999 directly.',
  },
  {
    id: 'pending-scope',
    question: 'Why are interactive maps, NID file uploads, and online payments not enabled yet?',
    answer:
      'Per ROADIX Web architecture decisions and OPEN_QUESTIONS.md, Mapbox browser tokens (Q12), NID document retention rules (Q9/Q13), and payment gateway selection (Q11) await formal approval before connecting external billing or file buckets.',
  },
] as const

export function HomeFaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id)

  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      id="faq"
    >
      <div className="text-center">
        <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-crimson">
          Transparency &amp; Scope
        </p>
        <h2
          className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-chassis sm:text-3xl"
          id="faq-heading"
        >
          Frequently asked questions
        </h2>
        <p className="mx-auto mt-2 max-w-[54ch] text-sm leading-6 text-ink-muted">
          Straight answers about verification rules, quotation locking,
          authentication, and platform boundaries.
        </p>
      </div>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id
          const panelId = `faq-panel-${item.id}`
          return (
            <div
              key={item.id}
              className={[
                'rounded-2xl border bg-white transition-[border-color,box-shadow] duration-150',
                isOpen
                  ? 'border-border-strong shadow-[var(--shadow-card)]'
                  : 'border-border-subtle shadow-2xs hover:border-border-strong',
              ].join(' ')}
            >
              <button
                aria-controls={panelId}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                type="button"
              >
                <span className="font-display text-sm font-bold text-chassis sm:text-base">
                  {item.question}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={[
                    'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
                    isOpen ? 'rotate-180 text-crimson' : '',
                  ].join(' ')}
                />
              </button>

              {isOpen && (
                <div
                  className="roadix-step-enter border-t border-border-subtle px-5 py-4 text-xs leading-6 text-ink-muted sm:text-sm"
                  id={panelId}
                >
                  {item.answer}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
