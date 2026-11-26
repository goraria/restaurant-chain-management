import "server-only";
import { sql, eq } from "drizzle-orm";
import { getDatabase } from "@/database";
import { reservations, diningTables } from "@/database/schema";
import { rawRequireActiveUserByExternalUserId } from "@/models/user"
import { rawCheckMerchantPermission, rawCheckPublicRestaurantStore } from "@/services/merchant-access"
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
import type { z } from "@gorth-com/structure/cores/zod";
import type { bookingInput } from "@/schemas/hospitality";
import type {
  availabilityInput,
  bookingStateInput,
  tableUpdateInput,
} from "@/schemas/booking";
export async function rawTableAvailability(
  p: z.infer<typeof availabilityInput>,
) {
  await rawCheckPublicRestaurantStore(p.storeId);
  return getDatabase().execute(
    sql`SELECT t.id,t.name,t.seats FROM dining_table t WHERE store_id=${p.storeId}::uuid AND active=1 AND seats>=${p.guests} AND NOT EXISTS(SELECT 1 FROM table_reservation r WHERE r.table_id=t.id AND r.status IN('confirmed','seated') AND r.starts_at<${p.endsAt}::timestamptz AND r.ends_at>${p.startsAt}::timestamptz) AND NOT EXISTS(SELECT 1 FROM dining_session s WHERE s.table_id=t.id AND s.status='open') ORDER BY t.seats,t.name LIMIT 100`,
  );
}
export async function rawCreateBooking(
  subject: string,
  p: z.infer<typeof bookingInput>,
) {
  const user = await rawRequireActiveUserByExternalUserId(subject);
  if (Date.parse(p.startsAt) <= Date.now())
    throw new RestaurantError("booking_in_past", 422);
  return getDatabase().transaction(async (tx) => {
    const [table] = await tx
      .select()
      .from(diningTables)
      .where(eq(diningTables.id, p.tableId))
      .for("update");
    if (!table || !table.active)
      throw new RestaurantError("table_not_found", 404);
    const store = await rawCheckPublicRestaurantStore(table.storeId);
    if (store.merchantId !== table.merchantId)
      throw new RestaurantError("store_not_found", 404);
    if (p.guests > table.seats)
      throw new RestaurantError("table_capacity_exceeded", 422);
    const seated = await tx.execute(
      sql`SELECT id FROM dining_session WHERE table_id=${p.tableId}::uuid AND status='open' LIMIT 1`,
    );
    if (seated.length) throw new RestaurantError("table_in_use", 409);
    const overlap = await tx.execute(
      sql`SELECT id FROM table_reservation WHERE table_id=${p.tableId}::uuid AND status IN('confirmed','seated') AND starts_at<${p.endsAt}::timestamptz AND ends_at>${p.startsAt}::timestamptz LIMIT 1`,
    );
    if (overlap.length) throw new RestaurantError("reservation_overlap", 409);
    return (
      await tx
        .insert(reservations)
        .values({
          ...p,
          userId: user.id,
          startsAt: new Date(p.startsAt),
          endsAt: new Date(p.endsAt),
        })
        .returning()
    )[0];
  });
}
export async function rawListBooking(subject: string) {
  const user = await rawRequireActiveUserByExternalUserId(subject);
  return getDatabase()
    .select({
      id: reservations.id,
      tableId: reservations.tableId,
      tableName: diningTables.name,
      storeId: diningTables.storeId,
      startsAt: reservations.startsAt,
      endsAt: reservations.endsAt,
      guests: reservations.guests,
      status: reservations.status,
      version: reservations.version,
    })
    .from(reservations)
    .innerJoin(diningTables, eq(diningTables.id, reservations.tableId))
    .where(eq(reservations.userId, user.id))
    .orderBy(sql`${reservations.startsAt} DESC`)
    .limit(100);
}
export async function rawUpdateBooking(
  token: string,
  subject: string,
  id: string,
  p: z.infer<typeof bookingStateInput>,
) {
  const user = await rawRequireActiveUserByExternalUserId(subject);
  return getDatabase().transaction(async (tx) => {
    const row = (
      await tx.execute(
        sql`SELECT r.*,t.merchant_id FROM table_reservation r JOIN dining_table t ON t.id=r.table_id WHERE r.id=${id}::uuid FOR UPDATE OF r`,
      )
    )[0];
    if (!row) throw new RestaurantError("not_found", 404);
    if (row.user_id !== user.id || p.status !== "cancelled")
      await rawCheckMerchantPermission(token, String(row.merchant_id), [
        "fulfillment",
      ]);
    if (row.version !== p.version)
      throw new RestaurantError("version_conflict", 409);
    const transitions: Record<string, string[]> = {
      confirmed: ["cancelled", "seated", "no_show"],
      seated: ["completed"],
      cancelled: [],
      completed: [],
      no_show: [],
    };
    if (!transitions[String(row.status)]?.includes(p.status))
      throw new RestaurantError("invalid_reservation_transition", 409);
    return (
      await tx
        .update(reservations)
        .set({ status: p.status, version: p.version + 1 })
        .where(eq(reservations.id, id))
        .returning()
    )[0];
  });
}
export async function rawUpdateDiningTable(
  token: string,
  id: string,
  p: z.infer<typeof tableUpdateInput>,
) {
  return getDatabase().transaction(async (tx) => {
    const [t] = await tx
      .select()
      .from(diningTables)
      .where(eq(diningTables.id, id))
      .for("update");
    if (!t) throw new RestaurantError("table_not_found", 404);
    await rawCheckMerchantPermission(token, t.merchantId, []);
    if (t.version !== p.version)
      throw new RestaurantError("version_conflict", 409);
    if (!p.active) {
      const open = await tx.execute(
        sql`SELECT id FROM dining_session WHERE table_id=${id}::uuid AND status='open' UNION ALL SELECT id FROM table_reservation WHERE table_id=${id}::uuid AND status IN('confirmed','seated') LIMIT 1`,
      );
      if (open.length) throw new RestaurantError("table_in_use", 409);
    }
    return (
      await tx
        .update(diningTables)
        .set({ ...p, version: p.version + 1 })
        .where(eq(diningTables.id, id))
        .returning()
    )[0];
  });
}
export async function rawPublicContent(storeId?: string) {
  if (storeId) await rawCheckPublicRestaurantStore(storeId);
  const rows = await getDatabase().execute(
    sql`SELECT id,store_id AS "storeId",title,body,kind,created_at AS "createdAt" FROM restaurant_content WHERE published ${storeId ? sql`AND store_id=${storeId}::uuid` : sql``} ORDER BY created_at DESC,id LIMIT 100`,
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
