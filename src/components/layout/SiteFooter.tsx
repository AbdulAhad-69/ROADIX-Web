import Link from "next/link";
import { RoadixBrand } from "@/components/brand/RoadixBrand";

interface SiteFooterProps {
  variant?: "public" | "dashboard" | "auth";
}

interface FooterLink {
  href: string;
  label: string;
  red?: boolean;
}

const DASHBOARD_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/#dispatch", label: "How It Works" },
  { href: "/sos", label: "New Help Request", red: true },
];

const PUBLIC_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
  { href: "/sos", label: "Get Roadside Help", red: true },
];

const AUTH_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/#dispatch", label: "How It Works" },
];

export function SiteFooter({ variant = "public" }: SiteFooterProps) {
  const isAuth = variant === "auth";
  const links =
    variant === "dashboard"
      ? DASHBOARD_LINKS
      : isAuth
        ? AUTH_LINKS
        : PUBLIC_LINKS;

  return (
    <footer className="relative border-t border-white/10 bg-gradient-to-r from-[#081324] via-[#0B192C] to-[#081324] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-roadix-red/55 to-transparent"
      />

      <div
        className={`mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${
          isAuth ? "py-3.5 sm:py-4" : "py-5 sm:py-5"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <RoadixBrand tone="light" size="compact" />
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-white/15 sm:inline-block"
          />
          <p className="font-sans text-xs leading-snug text-blue-200/80">
            {isAuth
              ? "© 2026 ROADIX · 24/7 Dhaka Roadside Assistance"
              : "Verified roadside dispatch · Dhaka & major highways"}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs font-medium sm:text-sm"
        >
          {links.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className={`inline-flex min-h-11 items-center rounded-lg px-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                item.red
                  ? "font-semibold text-red-300 hover:text-red-200"
                  : "text-blue-100/90 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {!isAuth ? (
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 font-sans text-[11px] text-blue-200/70 sm:px-6">
            <span>© 2026 ROADIX. All rights reserved.</span>
            <span>Dhaka, Bangladesh</span>
          </div>
        </div>
      ) : null}
    </footer>
  );
}
