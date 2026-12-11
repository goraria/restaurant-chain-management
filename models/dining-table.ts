import "server-only";
import { and, asc, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import {
  diningTables,
  reservations,
  kitchenTickets,
  kitchenEvents,
  diningSessions,
} from "@/database/schema";
import { rawRequireActiveUserByExternalUserId as localUser } from "@/models/user"
import {
  rawCheckMerchantPermission,
  rawCheckRestaurantStaff as staff,
} from "@/services/merchant-access";
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
import type { CommerceOrderRecord } from "@/utils/commerce-types";
import type {
  tableInput,
  reservationInput,
  kitchenInput,
  kitchenTransition,
} from "@/schemas/operations";
import type { z } from "@gorth-com/structure/cores/zod";
export async function rawListTables(
  token: string,
  merchantId: string,
  storeId: string,
) {
  await staff(token, merchantId, false, storeId);
  return getDatabase()
    .select()
    .from(diningTables)
    .where(and(eq(diningTables.merchantId, merchantId), eq(diningTables.storeId, storeId)))
    .orderBy(diningTables.name);
}
export async function rawCreateTable(
  token: string,
  p: z.infer<typeof tableInput>,
) {
  await staff(token, p.merchantId, true, p.storeId);
  const stores = await rawCommerceRequest<Array<{ id: string }>>(
    "/merchant/" + p.merchantId + "/store",
    { token },
  );
  if (!stores.some((s) => s.id === p.storeId))
    throw new RestaurantError("store_not_found", 404);
  const [table] = await getDatabase()
    .insert(diningTables)
    .values(p)
    .returning();
  return table;
}
export async function rawReserveTable(
  token: string,
  subject: string,
  p: z.infer<typeof reservationInput>,
) {
  const u = await localUser(subject);
  return getDatabase().transaction(async (tx) => {
    const [table] = await tx
      .select()
      .from(diningTables)
      .where(eq(diningTables.id, p.tableId))
      .for("update");
    if (!table || !table.active)
      throw new RestaurantError("table_not_found", 404);
    // Only staff book tables; no unauthenticated customer-controlled branch IDs.
    await staff(token, table.merchantId, false, table.storeId);
    if (p.guests > table.seats)
      throw new RestaurantError("table_capacity_exceeded", 422);
    const overlapping = await tx
      .select({ id: reservations.id })
      .from(reservations)
      .where(and(
        eq(reservations.tableId, p.tableId),
        inArray(reservations.status, ["confirmed", "seated"]),
        lt(reservations.startsAt, sql`${p.endsAt}::timestamptz`),
        gt(reservations.endsAt, sql`${p.startsAt}::timestamptz`),
      ))
      .limit(1);
    if (overlapping.length)
      throw new RestaurantError("reservation_overlap", 409);
    return (
      await tx
        .insert(reservations)
        .values({
          ...p,
          userId: u.id,
          startsAt: new Date(p.startsAt),
          endsAt: new Date(p.endsAt),
        })
        .returning()
    )[0];
  });
}
export async function rawListReservations(
  token: string,
  merchantId: string,
  storeId: string,
) {
  await staff(token, merchantId, false, storeId);
  return getDatabase()
    .select({ reservation: reservations })
    .from(reservations)
    .innerJoin(diningTables, eq(diningTables.id, reservations.tableId))
    .where(and(eq(diningTables.merchantId, merchantId), eq(diningTables.storeId, storeId)))
    .orderBy(reservations.startsAt)
    .limit(100);
}
export async function rawCreateKitchenTicket(
  token: string,
  subject: string,
  p: z.infer<typeof kitchenInput>,
) {
  const o = await rawCommerceRequest<CommerceOrderRecord>(
    "/order/" + p.commerceOrderId,
    { token },
  );
  await staff(token, o.merchant_id, false, o.store_id);
  const u = await localUser(subject);
  if (
    o.payment_status !== "paid" ||
    !["confirmed", "processing"].includes(o.status)
  )
    throw new RestaurantError("order_not_paid", 409);
  return getDatabase().transaction(async (tx) => {
    if (p.tableId) {
      const [t] = await tx
        .select()
        .from(diningTables)
        .where(eq(diningTables.id, p.tableId))
        .for("update");
      if (!t || t.merchantId !== o.merchant_id || t.storeId !== o.store_id)
        throw new RestaurantError("table_not_found", 404);
    }
    const [ticket] = await tx
      .insert(kitchenTickets)
      .values({
        commerceOrderId: p.commerceOrderId,
        merchantId: o.merchant_id,
        storeId: o.store_id,
        tableId: p.tableId,
      })
      .onConflictDoNothing()
      .returning();
    if (!ticket) {
      const existing = (
        await tx
          .select()
          .from(kitchenTickets)
          .where(eq(kitchenTickets.commerceOrderId, p.commerceOrderId))
      )[0];
      if (existing?.tableId !== p.tableId)
        throw new RestaurantError("ticket_binding_conflict", 409);
      return existing;
    }
    await tx
      .insert(kitchenEvents)
      .values({ ticketId: ticket.id, actorId: u.id, status: "queued" });
    return ticket;
  });
}
export async function rawListKitchen(
  token: string,
  merchantId: string,
  storeId: string,
) {
  await staff(token, merchantId, false, storeId);
  return getDatabase()
    .select()
    .from(kitchenTickets)
    .where(and(eq(kitchenTickets.merchantId, merchantId), eq(kitchenTickets.storeId, storeId)))
    .orderBy(kitchenTickets.createdAt)
    .limit(100);
}
export async function rawTransitionKitchen(
  token: string,
  subject: string,
  id: string,
  p: z.infer<typeof kitchenTransition>,
) {
  const u = await localUser(subject);
  return getDatabase().transaction(async (tx) => {
    const [ticket] = await tx
      .select()
      .from(kitchenTickets)
      .where(eq(kitchenTickets.id, id))
      .for("update");
    if (!ticket) throw new RestaurantError("ticket_not_found", 404);
    await staff(token, ticket.merchantId, false, ticket.storeId);
    if (ticket.version !== p.version)
      throw new RestaurantError("version_conflict", 409);
    const transitions: Record<string, string[]> = {
      queued: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: ["served"],
      served: [],
      cancelled: [],
    };
    if (!transitions[ticket.status]?.includes(p.status))
      throw new RestaurantError("invalid_kitchen_transition", 409);
    const order = await rawCommerceRequest<CommerceOrderRecord>(
      "/order/" + ticket.commerceOrderId,
      { token },
    );
    if (p.status !== "cancelled" && order.payment_status !== "paid")
      throw new RestaurantError("order_not_paid", 409);
    const [next] = await tx
      .update(kitchenTickets)
      .set({ status: p.status, version: ticket.version + 1 })
      .where(eq(kitchenTickets.id, id))
      .returning();
    await tx
      .insert(kitchenEvents)
      .values({ ticketId: id, actorId: u.id, status: p.status });
    return next;
  });
}
export async function rawUpdateDiningTableStatuses(
  token: string,
  ids: string[],
  active: 0 | 1,
) {
  const uniqueIds = [...new Set(ids)];
  return getDatabase().transaction(async (tx) => {
    const rows = await tx.select({ id: diningTables.id, merchant_id: diningTables.merchantId, store_id: diningTables.storeId })
      .from(diningTables).where(inArray(diningTables.id, uniqueIds)).orderBy(asc(diningTables.id)).for("update");
    if (rows.length !== uniqueIds.length) throw new RestaurantError("table_not_found", 404);
    const scopes = new Map(rows.map((row) => [String(row.store_id), String(row.merchant_id)]));
    for (const [storeId, merchantId] of scopes)
      await rawCheckMerchantPermission(token, merchantId, [], storeId);
    if (!active) {
      const inUse = await tx.select({ id: diningSessions.id }).from(diningSessions)
        .where(and(inArray(diningSessions.tableId, uniqueIds), eq(diningSessions.status, "open")))
        .unionAll(tx.select({ id: reservations.id }).from(reservations)
          .where(and(inArray(reservations.tableId, uniqueIds), inArray(reservations.status, ["confirmed", "seated"]))))
        .limit(1);
      if (inUse.length) throw new RestaurantError("table_in_use", 409);
    }
    const changed = await tx.update(diningTables).set({ active, version: sql`${diningTables.version} + 1` })
      .where(and(inArray(diningTables.id, uniqueIds), ne(diningTables.active, active))).returning({ id: diningTables.id });
    return { updated: changed.length };
  });
}
