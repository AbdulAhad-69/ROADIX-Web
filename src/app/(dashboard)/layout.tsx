import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/layout/DashboardNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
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
    <div className="flex min-h-screen flex-col bg-surface-subtle text-foreground">
      <DashboardNav user={session.user} />
      <main className="flex-1 bg-surface-subtle">{children}</main>
      <SiteFooter variant="dashboard" />
    </div>
  );
}
