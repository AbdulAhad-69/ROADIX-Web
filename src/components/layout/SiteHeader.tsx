import Image from "next/image";
import Link from "next/link";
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
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/roadix-mark.png"
            alt="ROADIX"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
            priority
          />
          <span className="font-display text-lg font-extrabold tracking-tight text-roadix-navy">
            ROADIX
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-semibold text-roadix-navy/80 md:flex"
        >
          <Link href="/#services" className="transition hover:text-roadix-navy">
            Services
          </Link>
          <Link href="/#workflow" className="transition hover:text-roadix-navy">
            How It Works
          </Link>
          <Link href="/#trust" className="transition hover:text-roadix-navy">
            Safety &amp; Quotes
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                {/* shortcut: route Dashboard to /sos until Steps 8-10 build role dashboards. */}
                <Link href="/sos">Dashboard</Link>
              </Button>
              <Button variant="emergency" size="sm" asChild>
                <Link href="/sos">Emergency SOS</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
              <Button variant="emergency" size="sm" asChild>
                <Link href="/login?next=/sos">Emergency SOS</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
