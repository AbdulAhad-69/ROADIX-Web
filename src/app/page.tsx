import { getServerEnv } from "@/config/env";
import { CommandRail } from "@/features/home/CommandRail";
import { DispatchCanvasSection } from "@/features/home/DispatchCanvasSection";
import { HeroSection } from "@/features/home/HeroSection";
import { ManifestoSection } from "@/features/home/ManifestoSection";
import { PartnerAndFooterSection } from "@/features/home/PartnerAndFooterSection";
import { ScrollProgressBar } from "@/features/home/ScrollProgressBar";
import { ServicesQuickPickSection } from "@/features/home/ServicesQuickPickSection";
import { getSession } from "@/server/auth/session";

export const dynamic = "force-dynamic";

async function getOptionalSessionUser() {
  if (!getServerEnv().DATABASE_URL) return null;
  try {
    const session = await getSession();
    return session ? { name: session.user.name, role: session.user.role } : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const user = await getOptionalSessionUser();
  const isAuthenticated = Boolean(user);

  return (
    <div className="min-h-screen bg-roadix-navy">
      <CommandRail user={user} />
      <ScrollProgressBar />

      {/* Desktop: Dark Blue outer frame + crisp 60% White rounded main canvas (overflow-clip preserves sticky descendants) */}
      <div className="lg:py-3 lg:pr-5 lg:pl-[224px]">
        <main className="overflow-clip rounded-3xl border border-white/15 bg-white text-roadix-navy-deep shadow-soft-lg">
          <HeroSection isAuthenticated={isAuthenticated} />
          <ManifestoSection />
          <ServicesQuickPickSection isAuthenticated={isAuthenticated} />
          <DispatchCanvasSection />
          <PartnerAndFooterSection isAuthenticated={isAuthenticated} />
        </main>
      </div>
    </div>
  );
}
