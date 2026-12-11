import { redirect } from "next/navigation";
import { SosIntakeForm } from "@/features/sos/SosIntakeForm";
import { getSession } from "@/server/auth/session";
import { listUserVehicles } from "@/server/services/vehicles.service";
import { isServiceCategoryId } from "@/shared/validators/requests";

export const dynamic = "force-dynamic";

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

  const savedVehicles = await listUserVehicles(session.user.id);

  return (
    <SosIntakeForm
      initialCategory={initialCategory}
      userName={session.user.name}
      savedVehicles={savedVehicles}
    />
  );
}
