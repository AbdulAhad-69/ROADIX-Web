import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Database, Layers, ShieldCheck } from "lucide-react";

const checks = [
  {
    icon: Layers,
    label: "Next.js App Router + Strict TypeScript + Tailwind v4",
    status: "Ready",
  },
  {
    icon: ShieldCheck,
    label: "60-30-10 Light Theme Tokens (White / Dark Blue / Red)",
    status: "Ready",
  },
  {
    icon: Database,
    label: "NeonDB Reset + Drizzle ACID Pool",
    status: "Connected",
  },
];

export default function FoundationPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* 30% Dark Blue structural header bar */}
        <div className="flex items-center justify-between bg-roadix-navy px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1.5">
              <Image
                src="/images/roadix-mark.png"
                alt="ROADIX brand mark"
                width={32}
                height={32}
                className="h-7 w-7 object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
                ROADIX Web — Step 1 Foundation
              </p>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Clean Architecture Starter
              </h1>
            </div>
          </div>

          <span className="rounded-full bg-roadix-red px-3 py-1 text-xs font-semibold text-white">
            Step 1
          </span>
        </div>

        {/* 60% White body */}
        <div className="space-y-5 p-6">
          <p className="text-sm leading-6 text-muted-foreground">
            Base Next.js, TypeScript, Tailwind CSS v4, shadcn/ui config, and NeonDB
            connectivity are initialized. Database schema, authentication, and
            product pages will be built one step at a time.
          </p>

          <ul className="space-y-2.5">
            {checks.map(({ icon: Icon, label, status }) => (
              <li
                key={label}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm"
              >
                <span className="flex items-center gap-2.5 font-medium text-roadix-navy-deep">
                  <Icon className="h-4 w-4 text-roadix-navy" aria-hidden="true" />
                  {label}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-roadix-navy">
                  <CheckCircle2 className="h-3.5 w-3.5 text-roadix-red" aria-hidden="true" />
                  {status}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <Link
              href="/api/v1/health"
              className="inline-flex h-10 items-center rounded-xl bg-roadix-red px-4 text-sm font-semibold text-white transition hover:bg-roadix-red-dark"
            >
              Verify /api/v1/health
            </Link>
            <span className="text-xs font-medium text-muted-foreground">
              Next: Step 2 — Relational DB Schema
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
