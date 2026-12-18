"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, LifeBuoy, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { RoadixBrand } from "@/components/brand/RoadixBrand";
import { usePrefersReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import type { UserRole } from "@/shared/constants/roadix";

interface DashboardNavProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
    requestedRole: UserRole;
  };
}

const ROLE_LABELS: Record<UserRole, string> = {
  motorist: "Motorist",
  mechanic: "Mechanic",
  admin: "Admin",
};

export function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const reducedMotion = usePrefersReducedMotion();
  const [signingOut, setSigningOut] = useState(false);

  const navItems = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    {
      href: "/sos",
      label: "Request Help",
      icon: LifeBuoy,
      active: pathname.startsWith("/sos") || pathname.startsWith("/requests/"),
    },
  ];

  const signOutLockRef = useRef(false);

  async function handleSignOut() {
    if (signOutLockRef.current) return;
    signOutLockRef.current = true;
    setSigningOut(true);
    try {
      await authClient.signOut();
      toast({
        title: "Signed out",
        description: "You have safely signed out of ROADIX.",
        variant: "info",
      });
      router.push("/login");
      router.refresh();
    } catch {
      toast({
        title: "Could not sign out",
        description: "Please try signing out again.",
        variant: "error",
      });
    } finally {
      signOutLockRef.current = false;
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-roadix-navy text-white shadow-soft-sm">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="group inline-flex min-h-11 shrink-0 items-center rounded-xl px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RoadixBrand tone="light" size="compact" />
          </Link>

          <nav
            aria-label="Workspace navigation"
            className="hidden items-center gap-1.5 sm:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    item.active
                      ? "text-white"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.active ? (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "dashboard-nav-active"}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl border border-white/20 bg-white/15"
                    />
                  ) : null}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="relative z-10">{item.label}</span>
                  {item.active ? (
                    <span
                      aria-hidden="true"
                      className="relative z-10 h-1.5 w-1.5 rounded-full bg-roadix-red"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {!pathname.startsWith("/sos") ? (
            <div className="hidden sm:block">
              <ChamferButton
                href="/sos"
                label="Request Help"
                variant="emergency"
              />
            </div>
          ) : null}

          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold leading-tight text-white">
              {user.name}
            </p>
            <p className="text-xs text-blue-100">
              {ROLE_LABELS[user.role]} account
            </p>
          </div>

          <button
            type="button"
            disabled={signingOut}
            aria-busy={signingOut || undefined}
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 text-sm font-semibold text-white transition-all hover:border-roadix-red/80 hover:bg-white/15 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip — keeps primary routes visible without hidden drawers */}
      <nav
        aria-label="Mobile workspace navigation"
        className="border-t border-white/15 bg-roadix-navy-deep/95 px-4 py-1.5 sm:hidden"
      >
        <div className="flex items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors ${
                  item.active
                    ? "border border-white/20 bg-white/15 text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.active ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-roadix-red"
                  />
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
