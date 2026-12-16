"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { GlitchText } from "@/components/ui/glitch-text";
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

export function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  // shortcut: show only implemented workspace links in Step 7; restore /motorist, /mechanic, and /admin tabs in Steps 8-10 as those pages are built.
  const navItems = [
    { href: "/", label: "Overview", active: pathname === "/" },
    {
      href: "/sos",
      label: "Emergency SOS",
      active: pathname.startsWith("/sos") || pathname.startsWith("/requests/"),
    },
  ];

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-roadix-navy/20 bg-roadix-navy text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <Image
              src="/images/roadix-mark.png"
              alt="ROADIX"
              width={512}
              height={512}
              className="h-8 w-8 object-contain"
            />
            <span className="font-display text-base font-semibold tracking-tight text-white">
              <GlitchText text="ROADIX" />
            </span>
          </Link>

          <nav aria-label="Workspace navigation" className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-1.5 font-mono text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
                  item.active
                    ? "text-white"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.active ? (
                  <motion.span
                    layoutId="dashboard-nav-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 border-l-2 border-roadix-red bg-white/15"
                  />
                ) : null}
                <span className="relative z-10">
                  <GlitchText text={item.label} />
                </span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!pathname.startsWith("/sos") ? (
            <ChamferButton
              href="/sos"
              label="NEW SOS"
              variant="emergency"
            />
          ) : null}

          <div className="hidden text-right md:block">
            <p className="text-xs font-semibold text-white">{user.name}</p>
            <p className="font-mono text-[11px] text-blue-200">{user.email}</p>
          </div>

          <Badge
            variant={user.role === "admin" ? "red" : "outline"}
            className="hidden sm:inline-flex"
          >
            {user.role}
          </Badge>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/25 px-3 font-mono text-xs font-medium text-white uppercase transition hover:border-roadix-red hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              <GlitchText text="Sign Out" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
