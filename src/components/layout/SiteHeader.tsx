import Link from "next/link";
import { RoadixBrand } from "@/components/brand/RoadixBrand";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/shared/constants/roadix";

interface SiteHeaderProps {
  user?: {
    name: string;
    role: UserRole;
  } | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 shadow-soft-xs backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-h-11 shrink-0 items-center rounded-xl px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roadix-navy"
        >
          <RoadixBrand tone="dark" size="compact" priority />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 text-sm font-semibold text-roadix-navy md:flex"
        >
          <Link
            href="/#services"
            className="inline-flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-roadix-navy-soft/60 hover:text-roadix-red"
          >
            Services
          </Link>
          <Link
            href="/#dispatch"
            className="inline-flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-roadix-navy-soft/60 hover:text-roadix-red"
          >
            How It Works
          </Link>
          <Link
            href="/#mechanics"
            className="inline-flex min-h-11 items-center rounded-xl px-3 transition-colors hover:bg-roadix-navy-soft/60 hover:text-roadix-red"
          >
            For Mechanics
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                {/* shortcut: route signed-in dashboard shortcut to /sos until Steps 8-10 build role dashboards. */}
                <Link href="/sos">My Requests</Link>
              </Button>
              <Button variant="emergency" size="sm" asChild>
                <Link href="/sos">Get Help</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
              <Button variant="emergency" size="sm" asChild>
                <Link href="/login?next=%2Fsos">Get Help</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
