import "server-only";
import { sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
export async function rawPublicMenus(store?: string) {
  const found = store
    ? await rawCommerceRequest<{ id: string }>(
        "/storefront/store/" + encodeURIComponent(store),
        { query: { business: "restaurant" } },
      )
    : null;
  const rows = await getDatabase().execute(
    sql`SELECT id,store_id AS "storeId",name,description FROM menu_collection WHERE active AND(starts_at IS NULL OR starts_at<=now()) AND(ends_at IS NULL OR ends_at>now()) ${found ? sql`AND store_id=${found.id}::uuid` : sql``} ORDER BY name,id LIMIT 100`,
  );
  if (!rows.length) return [];
  const stores = await rawCommerceRequest<Array<{ id: string }>>(
    "/storefront/store",
    {
      query: {
        business: "restaurant",
        ids: Array.from(new Set(rows.map((r) => String(r.storeId)))).join(","),
      },
    },
  );
  return rows.filter((r) => stores.some((s) => s.id === r.storeId));
}
export async function rawPublicMenuCollection(id: string) {
  const [row] = await getDatabase().execute(
    sql`SELECT product_ids AS "productIds",store_id AS "storeId" FROM menu_collection WHERE id=${id}::uuid AND active AND(starts_at IS NULL OR starts_at<=now()) AND(ends_at IS NULL OR ends_at>now())`,
  );
  if (!row) throw new RestaurantError("menu_not_published", 404);
  await rawCommerceRequest(
    "/storefront/store/" + encodeURIComponent(String(row.storeId)),
    { query: { business: "restaurant" } },
  );
  return row as { productIds: string[]; storeId: string };
}

