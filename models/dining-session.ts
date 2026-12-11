import "server-only";
import { and, asc, count, eq, getColumns, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgTable } from "drizzle-orm/pg-core";
import { getDatabase } from "@/database";
import { recipes, staffSchedules, staffAttendances, diningSessions, serviceTasks, menuCollections, restaurantContents,
  diningTables, recipeIngredients, diningOrders,
} from "@/database/schema";
import { rawDatabaseColumns, rawDatabaseInput } from "@/models/index";
import { rawRequireActiveUserByExternalUserId } from "@/models/user"
import { rawCheckMerchantPermission, rawCheckMerchantStore, rawCheckMerchantMember } from "@/services/merchant-access"
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
import { formatDomainRow } from "@/utils/formatter";
import { hasStaffScheduleByMemberOverlap } from "@/models/staff-schedule";
import type {
  HospitalityResource,
  HospitalityQuery,
} from "@/schemas/hospitality";
const tables = {
  recipe: recipes,
  schedule: staffSchedules,
  attendance: staffAttendances,
  seating: diningSessions,
  task: serviceTasks,
  menu: menuCollections,
  content: restaurantContents,
} as const;
export async function rawListHospitality(
  token: string,
  resource: HospitalityResource,
  q: HospitalityQuery,
) {
  const membership = await rawCheckMerchantPermission(token, q.merchantId, undefined, q.storeId);
  const table: AnyPgTable = tables[resource], columns = getColumns(table), db = getDatabase();
  const scopedTables = db.select({ id: diningTables.id }).from(diningTables).where(and(
    eq(diningTables.merchantId, q.merchantId), q.storeId ? eq(diningTables.storeId, q.storeId) : undefined,
    membership.canManage ? undefined : inArray(diningTables.storeId, membership.allowedStoreIds),
  ));
  const filter = resource === "seating" ? inArray(diningSessions.tableId, scopedTables)
    : and(eq(columns.merchantId, q.merchantId), q.storeId && resource !== "recipe" ? eq(columns.storeId, q.storeId) : undefined,
      membership.canManage || resource === "recipe" ? undefined : inArray(columns.storeId, membership.allowedStoreIds));
  const search =
    resource === "recipe" || resource === "menu"
      ? ilike(columns.name, "%" + q.q + "%")
      : resource === "task" || resource === "content"
        ? ilike(columns.title, "%" + q.q + "%")
        : undefined;
  let privacy: SQL | undefined;
  if (
    ["schedule", "attendance", "task"].includes(resource) &&
    !membership.canManage && !(q.storeId && membership.manageStoreIds.includes(q.storeId))
  ) {
    const self = { id: membership.subject };
    privacy =
      resource === "task"
        ? or(eq(columns.assigneeId, self.id), isNull(columns.assigneeId))
        : eq(columns.memberUserId, self.id);
  }
  return getDatabase().transaction(async (tx) => {
    const predicate = and(filter, search, privacy);
    const rows = await tx.select(rawDatabaseColumns(table)).from(table).where(predicate).orderBy(asc(columns.id)).limit(q.limit).offset(q.offset);
    const counts = await tx.select({ n: count() }).from(table).where(predicate);
    return {
      data: rows.map(formatDomainRow),
      total: Number(counts[0]?.n ?? 0),
      limit: q.limit,
      offset: q.offset,
    };
  });
}
export async function rawGetHospitality(
  token: string,
  resource: HospitalityResource,
  id: string,
) {
  const table: AnyPgTable = tables[resource],
    db = getDatabase();
  const rows = await db.select(rawDatabaseColumns(table)).from(table).where(eq(getColumns(table).id, id));
  const row = rows[0];
  if (!row) throw new RestaurantError("not_found", 404);
  let merchant = String(row.merchant_id ?? ""), store = row.store_id ? String(row.store_id) : undefined;
  if (resource === "seating") {
    const t = await db.select({ merchant_id: diningTables.merchantId, store_id: diningTables.storeId })
      .from(diningTables).where(eq(diningTables.id, String(row.table_id)));
    merchant = String(t[0]?.merchant_id ?? "");
    store = t[0]?.store_id ? String(t[0].store_id) : undefined;
  }
  const membership = await rawCheckMerchantPermission(token, merchant, undefined, store);
  if (
    ["schedule", "attendance", "task"].includes(resource) &&
    !membership.canManage && !(store && membership.manageStoreIds.includes(store))
  ) {
    const self = { id: membership.subject };
    if (
      resource === "task"
        ? row.assignee_id !== null && row.assignee_id !== self.id
        : row.member_user_id !== self.id
    )
      throw new RestaurantError("not_found", 404);
  }
  const result = formatDomainRow(row);
  if (resource === "recipe")
    result.ingredients = (
      await db.select(rawDatabaseColumns(recipeIngredients)).from(recipeIngredients)
        .where(eq(recipeIngredients.recipeId, id)).orderBy(asc(recipeIngredients.ingredientVariantId))
    ).map(formatDomainRow);
  if (resource === "seating")
    result.orders = (
      await db.select(rawDatabaseColumns(diningOrders)).from(diningOrders).where(eq(diningOrders.sessionId, id))
    ).map(formatDomainRow);
  return result;
}
export async function rawSaveHospitality(
  token: string,
  subject: string,
  resource: HospitalityResource,
  p: Record<string, unknown>,
  id?: string,
  version?: number,
) {
  const user = await rawRequireActiveUserByExternalUserId(subject);
  if (resource === "seating") {
    if (id) throw new RestaurantError("use_seating_close", 422);
    const db = getDatabase();
    return db.transaction(async (tx) => {
      const t = (
        await tx.select(rawDatabaseColumns(diningTables)).from(diningTables).where(eq(diningTables.id, String(p.tableId))).for("update")
      )[0];
      if (!t || !t.active) throw new RestaurantError("table_not_found", 404);
      await rawCheckMerchantPermission(token, String(t.merchant_id), ["fulfillment"], String(t.store_id));
      const r = await tx.insert(diningSessions).values({ tableId: String(p.tableId), openedByUserId: user.id })
        .returning(rawDatabaseColumns(diningSessions));
      return formatDomainRow(r[0]!);
    });
  }
  const merchantId = String(p.merchantId);
  await rawCheckMerchantPermission(
    token,
    merchantId,
    resource === "recipe" || resource === "menu" || resource === "content"
      ? ["catalog"]
      : resource === "task"
        ? ["fulfillment"]
        : [],
    p.storeId ? String(p.storeId) : undefined,
  );
  if (p.storeId) await rawCheckMerchantStore(token, merchantId, String(p.storeId));
  if (p.memberUserId)
    await rawCheckMerchantMember(token, merchantId, String(p.memberUserId), p.storeId ? String(p.storeId) : undefined);
  if (p.assigneeId)
    await rawCheckMerchantMember(token, merchantId, String(p.assigneeId), p.storeId ? String(p.storeId) : undefined);
  if (resource === "recipe") {
    const recipe = p as unknown as {
      dishVariantId: string;
      ingredients: Array<{
        ingredientVariantId: string;
        quantity: number;
        unit: string;
        notes: string | null;
      }>;
    };
    // Inventory references are validated against Commerce, never created locally.
    // Resolve only the requested IDs; never assume the first catalog page is complete.
    const wanted = [
      recipe.dishVariantId,
      ...recipe.ingredients.map((i) => i.ingredientVariantId),
    ];
    const variants = await rawCommerceRequest<Array<{ id: string }>>(
      "/merchant/" + merchantId + "/variant",
      { token, query: { ids: wanted.join(",") } },
    );
    for (const id of wanted)
      if (!variants.some((v) => v.id === id))
        throw new RestaurantError("variant_not_found", 404);
  }
  if (resource === "menu") {
    for (const productId of p.productIds as string[])
      await rawCommerceRequest(
        "/merchant/" + merchantId + "/product/" + productId,
        { token },
      );
  }
  const data = { ...p };
  delete data.ingredients;
  return getDatabase().transaction(async (tx) => {
    await tx.select({ lock: sql`pg_advisory_xact_lock(hashtext(${merchantId + ":" + resource}))` }).from(sql`(values (1)) as lock_scope(value)`);
    if (resource === "schedule" && p.status !== "cancelled") {
      const hasConflict = await hasStaffScheduleByMemberOverlap({
        merchantId,
        memberUserId: String(p.memberUserId),
        startsAt: String(p.startsAt),
        endsAt: String(p.endsAt),
        excludeId: id,
      }, tx);
      if (hasConflict) throw new RestaurantError("shift_overlap", 409);
    }
    if (resource === "attendance" && p.scheduleId) {
      const shift = (
        await tx.select({ id: staffSchedules.id }).from(staffSchedules).where(and(eq(staffSchedules.id, String(p.scheduleId)),
          eq(staffSchedules.merchantId, merchantId), eq(staffSchedules.storeId, String(p.storeId)), eq(staffSchedules.memberUserId, String(p.memberUserId))))
      )[0];
      if (!shift) throw new RestaurantError("schedule_binding_invalid", 422);
    }
    const table: AnyPgTable = tables[resource], columns = getColumns(table);
    const values = rawDatabaseInput(table, data);
    let rows;
    if (id) {
      if (!version) throw new RestaurantError("version_required", 422);
      delete values.merchantId;
      rows = await tx.update(table).set({ ...values, version: sql`${columns.version} + 1` })
        .where(and(eq(columns.id, id), eq(columns.merchantId, merchantId), eq(columns.version, version)))
        .returning(rawDatabaseColumns(table));
      if (!rows.length) throw new RestaurantError("version_conflict", 409);
    } else {
      if (resource === "recipe") values.createdByUserId = user.id;
      if (resource === "schedule")
        values.createdByUserId = user.id;
      if (resource === "attendance")
        values.recordedByUserId = user.id;
      if (resource === "content") values.createdByUserId = user.id;
      rows = await tx.insert(table).values(values).returning(rawDatabaseColumns(table));
    }
    const row = rows[0]!;
    if (resource === "recipe") {
      await tx.delete(recipeIngredients).where(eq(recipeIngredients.recipeId, String(row.id)));
      for (const i of p.ingredients as Array<{
        ingredientVariantId: string;
        quantity: number;
        unit: string;
        notes: string | null;
      }>)
        await tx.insert(recipeIngredients).values({ recipeId: String(row.id), ingredientVariantId: i.ingredientVariantId,
          quantity: String(i.quantity), unit: i.unit, notes: i.notes });
    }
    return formatDomainRow(row);
  });
}
export async function rawDeleteHospitality(
  token: string,
  resource: HospitalityResource,
  id: string,
  version: number,
) {
  const row = await rawGetHospitality(token, resource, id);
  if (resource === "seating")
    throw new RestaurantError("seating_must_be_closed", 409);
  await rawCheckMerchantPermission(token, String(row.merchantId), [], row.storeId ? String(row.storeId) : undefined);
  const table: AnyPgTable = tables[resource], columns = getColumns(table);
  const rows = await getDatabase().delete(table).where(and(eq(columns.id, id), eq(columns.version, version)))
    .returning({ id: columns.id });
  if (!rows.length) throw new RestaurantError("version_conflict", 409);
  return { deleted: true };
}
export async function rawLinkSeatingOrder(
  token: string,
  subject: string,
  id: string,
  commerceOrderId: string,
) {
  const user = await rawRequireActiveUserByExternalUserId(subject);
  return getDatabase().transaction(async (tx) => {
    const s = (
      await tx.select({ ...rawDatabaseColumns(diningSessions), status: diningSessions.status, version: diningSessions.version, merchant_id: diningTables.merchantId, store_id: diningTables.storeId })
        .from(diningSessions).innerJoin(diningTables, eq(diningTables.id, diningSessions.tableId))
        .where(eq(diningSessions.id, id)).for("update", { of: diningSessions })
    )[0];
    if (!s || s.status !== "open")
      throw new RestaurantError("seating_not_open", 409);
    await rawCheckMerchantPermission(token, String(s.merchant_id), ["fulfillment"], String(s.store_id));
    const o = await rawCommerceRequest<{ merchant_id: string; store_id: string }>(
      "/order/" + commerceOrderId,
      { token },
    );
    if (o.merchant_id !== s.merchant_id || o.store_id !== s.store_id)
      throw new RestaurantError("order_binding_invalid", 422);
    await tx.insert(diningOrders).values({ sessionId: id, commerceOrderId, addedByUserId: user.id })
      .onConflictDoNothing({ target: [diningOrders.sessionId, diningOrders.commerceOrderId] });
    return { linked: true };
  });
}
export async function rawCloseSeating(token: string, id: string, version: number) {
  return getDatabase().transaction(async (tx) => {
    const s = (
      await tx.select({ ...rawDatabaseColumns(diningSessions), status: diningSessions.status, version: diningSessions.version, merchant_id: diningTables.merchantId, store_id: diningTables.storeId })
        .from(diningSessions).innerJoin(diningTables, eq(diningTables.id, diningSessions.tableId))
        .where(eq(diningSessions.id, id)).for("update", { of: diningSessions })
    )[0];
    if (!s) throw new RestaurantError("not_found", 404);
    await rawCheckMerchantPermission(token, String(s.merchant_id), ["fulfillment"], String(s.store_id));
    if (s.version !== version || s.status !== "open")
      throw new RestaurantError("version_conflict", 409);
    const links = await tx.select({ commerce_order_id: diningOrders.commerceOrderId }).from(diningOrders).where(eq(diningOrders.sessionId, id));
    for (const l of links) {
      const o = await rawCommerceRequest<{
        payment_status: string;
        status: string;
      }>("/order/" + l.commerce_order_id, { token });
      if (
        o.payment_status !== "paid" &&
        !["cancelled", "refunded"].includes(o.status)
      )
        throw new RestaurantError("unsettled_order", 409);
    }
    return formatDomainRow(
      (
        await tx.update(diningSessions).set({ status: "closed", closedAt: sql`now()`, version: sql`${diningSessions.version} + 1` })
          .where(eq(diningSessions.id, id)).returning(rawDatabaseColumns(diningSessions))
      )[0]!,
    );
  });
}

