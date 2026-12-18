import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SosIntakeForm } from "@/features/sos/SosIntakeForm";
import { getSession } from "@/server/auth/session";
import { listMotoristRequests } from "@/server/services/requests.service";
import { listUserVehicles } from "@/server/services/vehicles.service";
import { isServiceCategoryId } from "@/shared/validators/requests";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get Roadside Help",
  description:
    "Request verified roadside assistance in Bangladesh in three calm steps.",
};

export default async function SosPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const initialCategory = isServiceCategoryId(params.category)
    ? params.category
    : "battery_electrical";

  const sosPath = isServiceCategoryId(params.category)
    ? `/sos?category=${params.category}`
    : "/sos";

  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(sosPath)}`);
  }

  const [savedVehicles, recentRequests] = await Promise.all([
    listUserVehicles(session.user.id),
    listMotoristRequests(session.user.id),
  ]);

  return (
    <SosIntakeForm
      initialCategory={initialCategory}
      userName={session.user.name}
      savedVehicles={savedVehicles}
      recentRequests={recentRequests.slice(0, 5)}
    />
  );
}
