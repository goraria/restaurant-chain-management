import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { getDatabase } from "@/database";
import { rawRequireActiveUserByExternalUserId } from "@/models/user"
import { rawCheckMerchantPermission, rawCheckMerchantStore, rawCheckMerchantMember } from "@/services/merchant-access"
import { rawCommerceRequest } from "@/services/commerce-client";
import { RestaurantError } from "@/lib/restaurant-error";
import { formatDomainRow } from "@/utils/formatter";
import type {
  HospitalityResource,
  HospitalityQuery,
} from "@/schemas/hospitality";
const tables = {
  recipe: "recipe",
  schedule: "staff_schedule",
  attendance: "staff_attendance",
  seating: "dining_session",
  task: "service_task",
  menu: "menu_collection",
  content: "restaurant_content",
} as const;
export async function rawListHospitality(
  token: string,
  resource: HospitalityResource,
  q: HospitalityQuery,
) {
  const membership = await rawCheckMerchantPermission(token, q.merchantId, undefined, q.storeId);
  const allowedStores = membership.allowedStoreIds.length ? sql`IN (${sql.join(membership.allowedStoreIds.map(id => sql`${id}::uuid`), sql`, `)})` : sql`IN (NULL)`;
  const branchScope = membership.canManage || resource === "recipe" ? sql`` : resource === "seating" ? sql`AND table_id IN (SELECT id FROM dining_table WHERE store_id ${allowedStores})` : sql`AND store_id ${allowedStores}`;
  const table = sql.identifier(tables[resource]);
  const filter =
    resource === "seating"
      ? sql`table_id IN(SELECT id FROM dining_table WHERE merchant_id=${q.merchantId}::uuid ${q.storeId ? sql`AND store_id=${q.storeId}::uuid` : sql``})`
      : sql`merchant_id=${q.merchantId}::uuid ${q.storeId && resource !== "recipe" ? sql`AND store_id=${q.storeId}::uuid` : sql``}`;
  const search =
    resource === "recipe" || resource === "menu"
      ? sql`AND name ILIKE ${"%" + q.q + "%"}`
      : resource === "task" || resource === "content"
        ? sql`AND title ILIKE ${"%" + q.q + "%"}`
        : sql``;
  let privacy = sql``;
  if (
    ["schedule", "attendance", "task"].includes(resource) &&
    !membership.canManage && !(q.storeId && membership.manageStoreIds.includes(q.storeId))
  ) {
    const self = { id: membership.subject };
    privacy =
      resource === "task"
        ? sql`AND (assignee_id=${self.id}::uuid OR assignee_id IS NULL)`
        : sql`AND member_user_id=${self.id}::uuid`;
  }
  return getDatabase().transaction(async (tx) => {
    const rows = await tx.execute(
      sql`SELECT * FROM ${table} WHERE ${filter} ${branchScope} ${search} ${privacy} ORDER BY id LIMIT ${q.limit} OFFSET ${q.offset}`,
    );
    const count = await tx.execute(
      sql`SELECT count(*)::int AS n FROM ${table} WHERE ${filter} ${branchScope} ${search} ${privacy}`,
    );
    return {
      data: rows.map(formatDomainRow),
      total: Number(count[0]?.n ?? 0),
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
  const table = sql.identifier(tables[resource]),
    db = getDatabase();
  const rows = await db.execute(
    sql`SELECT * FROM ${table} WHERE id=${id}::uuid`,
  );
  const row = rows[0];
  if (!row) throw new RestaurantError("not_found", 404);
  let merchant = String(row.merchant_id ?? ""), store = row.store_id ? String(row.store_id) : undefined;
  if (resource === "seating") {
    const t = await db.execute(
      sql`SELECT merchant_id,store_id FROM dining_table WHERE id=${row.table_id}::uuid`,
    );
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
      await db.execute(
        sql`SELECT * FROM recipe_ingredient WHERE recipe_id=${id}::uuid ORDER BY ingredient_variant_id`,
      )
    ).map(formatDomainRow);
  if (resource === "seating")
    result.orders = (
      await db.execute(
        sql`SELECT * FROM dining_order WHERE session_id=${id}::uuid`,
      )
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
        await tx.execute(
          sql`SELECT * FROM dining_table WHERE id=${p.tableId}::uuid FOR UPDATE`,
        )
      )[0];
      if (!t || !t.active) throw new RestaurantError("table_not_found", 404);
      await rawCheckMerchantPermission(token, String(t.merchant_id), ["fulfillment"], String(t.store_id));
      const r = await tx.execute(
        sql`INSERT INTO dining_session(table_id,opened_by_user_id) VALUES(${p.tableId}::uuid,${user.id}::uuid) RETURNING *`,
      );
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
  const columnMap: Record<string, string> = {
    merchantId: "merchant_id",
    storeId: "store_id",
    dishVariantId: "dish_variant_id",
    cookMinutes: "cook_minutes",
    prepMinutes: "prep_minutes",
    memberUserId: "member_user_id",
    startsAt: "starts_at",
    endsAt: "ends_at",
    scheduleId: "schedule_id",
    workDate: "work_date",
    checkedInAt: "checked_in_at",
    checkedOutAt: "checked_out_at",
    breakMinutes: "break_minutes",
    assigneeId: "assignee_id",
    dueAt: "due_at",
    productIds: "product_ids",
  };
  const entries = Object.entries(data).map(
    ([k, v]) => [columnMap[k] ?? k, v] as const,
  );
  const value = (column: string, v: unknown): SQL =>
    column === "product_ids" ? sql`${JSON.stringify(v)}::jsonb` : sql`${v}`;
  return getDatabase().transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${merchantId + ":" + resource}))`,
    );
    if (resource === "schedule" && p.status !== "cancelled") {
      const overlaps = await tx.execute(
        sql`SELECT id FROM staff_schedule WHERE merchant_id=${merchantId}::uuid AND member_user_id=${p.memberUserId}::uuid AND status<>'cancelled' AND starts_at<${p.endsAt}::timestamptz AND ends_at>${p.startsAt}::timestamptz AND (${id ?? null}::uuid IS NULL OR id<>${id ?? null}::uuid)`,
      );
      if (overlaps.length) throw new RestaurantError("shift_overlap", 409);
    }
    if (resource === "attendance" && p.scheduleId) {
      const shift = (
        await tx.execute(
          sql`SELECT id FROM staff_schedule WHERE id=${p.scheduleId}::uuid AND merchant_id=${merchantId}::uuid AND store_id=${p.storeId}::uuid AND member_user_id=${p.memberUserId}::uuid`,
        )
      )[0];
      if (!shift) throw new RestaurantError("schedule_binding_invalid", 422);
    }
    const table = sql.identifier(tables[resource]);
    let rows;
    if (id) {
      if (!version) throw new RestaurantError("version_required", 422);
      rows = await tx.execute(
        sql`UPDATE ${table} SET ${sql.join(
          entries
            .filter(([c]) => c !== "merchant_id")
            .map(([c, v]) => sql`${sql.identifier(c)}=${value(c, v)}`),
          sql`, `,
        )},version=version+1 WHERE id=${id}::uuid AND merchant_id=${merchantId}::uuid AND version=${version} RETURNING *`,
      );
      if (!rows.length) throw new RestaurantError("version_conflict", 409);
    } else {
      if (resource === "recipe") entries.push(["created_by_user_id", user.id]);
      if (resource === "schedule")
        entries.push(["created_by_user_id", user.id]);
      if (resource === "attendance")
        entries.push(["recorded_by_user_id", user.id]);
      if (resource === "content") entries.push(["created_by_user_id", user.id]);
      rows = await tx.execute(
        sql`INSERT INTO ${table}(${sql.join(
          entries.map(([c]) => sql.identifier(c)),
          sql`, `,
        )}) VALUES(${sql.join(
          entries.map(([c, v]) => value(c, v)),
          sql`, `,
        )}) RETURNING *`,
      );
    }
    const row = rows[0]!;
    if (resource === "recipe") {
      await tx.execute(
        sql`DELETE FROM recipe_ingredient WHERE recipe_id=${row.id}::uuid`,
      );
      for (const i of p.ingredients as Array<{
        ingredientVariantId: string;
        quantity: number;
        unit: string;
        notes: string | null;
      }>)
        await tx.execute(
          sql`INSERT INTO recipe_ingredient(recipe_id,ingredient_variant_id,quantity,unit,notes) VALUES(${row.id}::uuid,${i.ingredientVariantId}::uuid,${i.quantity},${i.unit},${i.notes})`,
        );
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
  const rows = await getDatabase().execute(
    sql`DELETE FROM ${sql.identifier(tables[resource])} WHERE id=${id}::uuid AND version=${version} RETURNING id`,
  );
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
      await tx.execute(
        sql`SELECT s.*,t.merchant_id,t.store_id FROM dining_session s JOIN dining_table t ON t.id=s.table_id WHERE s.id=${id}::uuid FOR UPDATE OF s`,
      )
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
    await tx.execute(
      sql`INSERT INTO dining_order(session_id,commerce_order_id,added_by_user_id) VALUES(${id}::uuid,${commerceOrderId}::uuid,${user.id}::uuid) ON CONFLICT(session_id,commerce_order_id) DO NOTHING`,
    );
    return { linked: true };
  });
}
export async function rawCloseSeating(token: string, id: string, version: number) {
  return getDatabase().transaction(async (tx) => {
    const s = (
      await tx.execute(
        sql`SELECT s.*,t.merchant_id,t.store_id FROM dining_session s JOIN dining_table t ON t.id=s.table_id WHERE s.id=${id}::uuid FOR UPDATE OF s`,
      )
    )[0];
    if (!s) throw new RestaurantError("not_found", 404);
    await rawCheckMerchantPermission(token, String(s.merchant_id), ["fulfillment"], String(s.store_id));
    if (s.version !== version || s.status !== "open")
      throw new RestaurantError("version_conflict", 409);
    const links = await tx.execute(
      sql`SELECT commerce_order_id FROM dining_order WHERE session_id=${id}::uuid`,
    );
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
        await tx.execute(
          sql`UPDATE dining_session SET status='closed',closed_at=now(),version=version+1 WHERE id=${id}::uuid RETURNING *`,
        )
      )[0]!,
    );
  });
}

