import "server-only";
import { and, asc, desc, eq, getColumns, gt, gte, inArray, lt, ne, notExists, sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { reservations, diningTables, diningSessions, restaurantContents } from "@/database/schema";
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
  const db = getDatabase();
  return db.select({ id: diningTables.id, name: diningTables.name, seats: diningTables.seats }).from(diningTables)
    .where(and(eq(diningTables.storeId, p.storeId), eq(diningTables.active, 1), gte(diningTables.seats, p.guests),
      notExists(db.select({ id: reservations.id }).from(reservations).where(and(eq(reservations.tableId, diningTables.id),
        inArray(reservations.status, ["confirmed", "seated"]), lt(reservations.startsAt, new Date(p.endsAt)), gt(reservations.endsAt, new Date(p.startsAt))))),
      notExists(db.select({ id: diningSessions.id }).from(diningSessions).where(and(eq(diningSessions.tableId, diningTables.id), eq(diningSessions.status, "open")))),
    )).orderBy(asc(diningTables.seats), asc(diningTables.name)).limit(100);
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
    const seated = await tx.select({ id: diningSessions.id }).from(diningSessions)
      .where(and(eq(diningSessions.tableId, p.tableId), eq(diningSessions.status, "open"))).limit(1);
    if (seated.length) throw new RestaurantError("table_in_use", 409);
    const overlap = await tx.select({ id: reservations.id }).from(reservations).where(and(
      eq(reservations.tableId, p.tableId), inArray(reservations.status, ["confirmed", "seated"]),
      lt(reservations.startsAt, new Date(p.endsAt)), gt(reservations.endsAt, new Date(p.startsAt)),
    )).limit(1);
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
    .orderBy(desc(reservations.startsAt))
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
      await tx.select({ ...getColumns(reservations), merchant_id: diningTables.merchantId })
        .from(reservations).innerJoin(diningTables, eq(diningTables.id, reservations.tableId))
        .where(eq(reservations.id, id)).for("update", { of: reservations })
    )[0];
    if (!row) throw new RestaurantError("not_found", 404);
    if (row.userId !== user.id || p.status !== "cancelled")
      await rawCheckMerchantPermission(token, String(row.merchant_id), [
        "fulfillment",
      ]);
    if (row.version !== p.version)
      throw new RestaurantError("version_conflict", 409);
    assertReservationTransition(String(row.status), p.status);
    return (
      await tx
        .update(reservations)
        .set({ status: p.status, version: p.version + 1 })
        .where(eq(reservations.id, id))
        .returning()
    )[0];
  });
}

function assertReservationTransition(from: string, to: string) {
  const transitions: Record<string, string[]> = {
    confirmed: ["cancelled", "seated", "no_show"],
    seated: ["completed"],
  };
  if (!transitions[from]?.includes(to))
    throw new RestaurantError("invalid_reservation_transition", 409);
}

export async function rawUpdateReservationStatuses(
  token: string,
  ids: string[],
  status: z.infer<typeof bookingStateInput>["status"],
) {
  const uniqueIds = [...new Set(ids)];
  return getDatabase().transaction(async (tx) => {
    const rows = await tx.select({ id: reservations.id, status: reservations.status,
      merchant_id: diningTables.merchantId, store_id: diningTables.storeId,
    }).from(reservations).innerJoin(diningTables, eq(diningTables.id, reservations.tableId))
      .where(inArray(reservations.id, uniqueIds)).orderBy(asc(reservations.id)).for("update", { of: reservations });
    if (rows.length !== uniqueIds.length) throw new RestaurantError("not_found", 404);
    const scopes = new Map(rows.map((row) => [String(row.store_id), String(row.merchant_id)]));
    for (const [storeId, merchantId] of scopes)
      await rawCheckMerchantPermission(token, merchantId, ["fulfillment"], storeId);
    for (const row of rows)
      if (row.status !== status) assertReservationTransition(String(row.status), status);
    const changed = await tx.update(reservations).set({ status, version: sql`${reservations.version} + 1` })
      .where(and(inArray(reservations.id, uniqueIds), ne(reservations.status, status))).returning({ id: reservations.id });
    return { updated: changed.length };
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
      const open = await tx.select({ id: diningSessions.id }).from(diningSessions)
        .where(and(eq(diningSessions.tableId, id), eq(diningSessions.status, "open")))
        .unionAll(tx.select({ id: reservations.id }).from(reservations)
          .where(and(eq(reservations.tableId, id), inArray(reservations.status, ["confirmed", "seated"]))))
        .limit(1);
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
  const rows = await getDatabase().select({ id: restaurantContents.id, storeId: restaurantContents.storeId,
    title: restaurantContents.title, body: restaurantContents.body, kind: restaurantContents.kind, createdAt: restaurantContents.createdAt,
  }).from(restaurantContents).where(and(eq(restaurantContents.published, true), storeId ? eq(restaurantContents.storeId, storeId) : undefined))
    .orderBy(desc(restaurantContents.createdAt), asc(restaurantContents.id)).limit(100);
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
