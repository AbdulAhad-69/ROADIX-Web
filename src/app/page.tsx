import { getServerEnv } from "@/config/env";
import { CommandRail } from "@/features/home/CommandRail";
import { DispatchCanvasSection } from "@/features/home/DispatchCanvasSection";
import { HeroSection } from "@/features/home/HeroSection";
import { ManifestoSection } from "@/features/home/ManifestoSection";
import { PartnerAndFooterSection } from "@/features/home/PartnerAndFooterSection";
import { ScrollProgressBar } from "@/features/home/ScrollProgressBar";
import { ServicesAccordionSection } from "@/features/home/ServicesAccordionSection";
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

      {/* Desktop: Dark Blue outer frame + crisp 60% White chamfered main canvas */}
      <div className="lg:py-3 lg:pr-5 lg:pl-[224px]">
        <main className="chamfer-md border border-white/20 bg-white text-roadix-navy-deep shadow-xs">
          <HeroSection isAuthenticated={isAuthenticated} />
          <ManifestoSection />
          <ServicesAccordionSection isAuthenticated={isAuthenticated} />
          <DispatchCanvasSection />
          <PartnerAndFooterSection isAuthenticated={isAuthenticated} />
        </main>
      </div>
    </div>
  );
}
