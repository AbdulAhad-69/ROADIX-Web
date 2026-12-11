import { desc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { vehicles } from "@/server/db/schema";
import type { VehicleSummary } from "@/shared/types/requests";

export async function listUserVehicles(ownerId: string): Promise<VehicleSummary[]> {
  const rows = await getDb()
    .select({
      id: vehicles.id,
      vehicleType: vehicles.vehicleType,
      make: vehicles.make,
      model: vehicles.model,
      year: vehicles.year,
      licensePlate: vehicles.licensePlate,
      color: vehicles.color,
      isPrimary: vehicles.isPrimary,
    })
    .from(vehicles)
    .where(eq(vehicles.ownerId, ownerId))
    .orderBy(desc(vehicles.isPrimary), desc(vehicles.createdAt));

  return rows;
}
