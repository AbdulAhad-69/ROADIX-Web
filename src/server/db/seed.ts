import "dotenv/config";
import { getDb } from "./index";
import { serviceCategories } from "./schema";
import { SERVICE_CATEGORIES } from "@/shared/constants/roadix";

async function seed() {
  const db = getDb();

  for (const cat of SERVICE_CATEGORIES) {
    await db
      .insert(serviceCategories)
      .values({
        id: cat.id,
        label: cat.label,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: serviceCategories.id,
        set: {
          label: cat.label,
          description: cat.description,
          sortOrder: cat.sortOrder,
        },
      });
  }

  console.log(`Seeded ${SERVICE_CATEGORIES.length} ROADIX service categories.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
