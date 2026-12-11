import "server-only";
import { and, asc, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { menuCollections as table } from "@/database/schema";
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
export async function rawPublicMenus(store?: string) {
  const found = store
    ? await rawCommerceRequest<{ id: string }>(
        "/storefront/store/" + encodeURIComponent(store),
        { query: { business: "restaurant" } },
      )
    : null;
  const rows = await getDatabase().select({ id: table.id, storeId: table.storeId,
    name: table.name, description: table.description, template: table.template, layout: table.layout,
  }).from(table).where(and(eq(table.active, true),
    or(isNull(table.startsAt), lte(table.startsAt, sql`now()`)),
    or(isNull(table.endsAt), gt(table.endsAt, sql`now()`)),
    found ? eq(table.storeId, found.id) : undefined,
  )).orderBy(asc(table.name), asc(table.id)).limit(100);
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
  const [row] = await getDatabase().select({ productIds: table.productIds, storeId: table.storeId })
    .from(table).where(and(eq(table.id, id), eq(table.active, true),
      or(isNull(table.startsAt), lte(table.startsAt, sql`now()`)),
      or(isNull(table.endsAt), gt(table.endsAt, sql`now()`)),
    ));
  if (!row) throw new RestaurantError("menu_not_published", 404);
  await rawCommerceRequest(
    "/storefront/store/" + encodeURIComponent(String(row.storeId)),
    { query: { business: "restaurant" } },
  );
  return row as { productIds: string[]; storeId: string };
}

