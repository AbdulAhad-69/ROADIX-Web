"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

  const navItems = [
    { href: "/motorist", label: "Motorist", show: true },
    {
      href: "/mechanic",
      label: "Mechanic",
      show:
        user.role === "mechanic" ||
        user.role === "admin" ||
        user.requestedRole === "mechanic",
    },
    { href: "/admin", label: "Admin Ops", show: user.role === "admin" },
  ].filter((item) => item.show);

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-roadix-navy/15 bg-roadix-navy text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1">
              <Image
                src="/images/roadix-mark.png"
                alt="ROADIX"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
            </div>
            <span className="font-display text-base font-extrabold tracking-tight text-white">
              ROADIX
            </span>
          </Link>

          <nav aria-label="Workspace navigation" className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-white text-roadix-navy"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="emergency" size="sm" asChild>
            <Link href="/sos">New SOS</Link>
          </Button>

          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-white">{user.name}</p>
            <p className="text-[11px] text-blue-200">{user.email}</p>
          </div>

          <Badge variant={user.role === "admin" ? "red" : "outline"}>
            {user.role}
          </Badge>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
