import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/layout/DashboardNav";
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
    <div className="min-h-screen bg-white text-foreground">
      <DashboardNav user={session.user} />
      <main className="min-h-[calc(100vh-4rem)] bg-white">{children}</main>
    </div>
  );
}
