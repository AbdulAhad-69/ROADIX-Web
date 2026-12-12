import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { GlitchText } from "@/components/ui/glitch-text";
import { getSession } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login?next=%2Fsos");
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-foreground">
      <DashboardNav user={session.user} />
      <main className="flex-1 bg-white">{children}</main>

      <footer className="border-t border-roadix-navy/20 bg-roadix-navy-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/roadix-mark.png"
              alt="ROADIX"
              width={512}
              height={512}
              className="h-6 w-6 object-contain"
            />
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              ROADIX
            </span>
            <span className="hidden font-mono text-[11px] tracking-[0.08em] text-blue-200/75 uppercase sm:inline">
              · DHAKA, BANGLADESH · QUOTE-LOCKED ROADSIDE DISPATCH
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.08em] text-blue-100/85 uppercase">
            <Link href="/" className="transition hover:text-white">
              <GlitchText text="Overview" />
            </Link>
            <Link href="/#services" className="transition hover:text-white">
              <GlitchText text="Services" />
            </Link>
            <Link href="/sos" className="text-red-300 transition hover:text-red-200">
              <GlitchText text="New SOS" />
            </Link>
            <span className="text-blue-200/60">© 2026 ROADIX WEB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
