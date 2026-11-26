import "server-only";
import { sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { rawCheckRestaurantStaff } from "@/services/merchant-access"
import { RestaurantError } from "@/lib/restaurant-error";
import { formatDomainRow } from "@/utils/formatter";
import type { z } from "@gorth-com/structure/cores/zod";
import type {
  operationResource,
  operationPage,
} from "@/schemas/operation-query";
const tables = {
  table: "dining_table",
  reservation: "table_reservation",
  kitchen: "kitchen_ticket",
} as const;
export async function rawListOperationPage(
  token: string,
  resource: z.infer<typeof operationResource>,
  p: z.infer<typeof operationPage>,
) {
  await rawCheckRestaurantStaff(token, p.merchantId, false, p.storeId);
  const from =
    resource === "reservation"
      ? sql`table_reservation x JOIN dining_table t ON t.id=x.table_id`
      : sql`${sql.identifier(tables[resource])} x`;
  const scope =
    resource === "reservation"
      ? sql`t.merchant_id=${p.merchantId}::uuid AND t.store_id=${p.storeId}::uuid`
      : sql`x.merchant_id=${p.merchantId}::uuid AND x.store_id=${p.storeId}::uuid`;
  const search =
    resource === "table"
      ? sql`x.name ILIKE ${"%" + p.q + "%"}`
      : sql`(x.status ILIKE ${"%" + p.q + "%"} OR x.id::text ILIKE ${"%" + p.q + "%"})`;
  return getDatabase().transaction(async (tx) => {
    const rows = await tx.execute(
      sql`SELECT x.* ${resource === "reservation" ? sql`,t.name AS table_name` : sql``} FROM ${from} WHERE ${scope} AND ${search} ORDER BY x.id LIMIT ${p.limit} OFFSET ${p.offset}`,
    );
    const count = await tx.execute(
      sql`SELECT count(*)::int n FROM ${from} WHERE ${scope} AND ${search}`,
    );
    return {
      data: rows.map(formatDomainRow),
      total: Number(count[0]!.n),
      limit: p.limit,
      offset: p.offset,
    };
  });
}
export async function rawGetOperation(
  token: string,
  resource: z.infer<typeof operationResource>,
  id: string,
) {
  const db = getDatabase(),
    row = (
      await db.execute(
        sql`SELECT * FROM ${sql.identifier(tables[resource])} WHERE id=${id}::uuid`,
      )
    )[0];
  if (!row) throw new RestaurantError("not_found", 404);
  let merchant = row.merchant_id,
    store = row.store_id;
  if (resource === "reservation") {
    const t = (
      await db.execute(
        sql`SELECT merchant_id,store_id FROM dining_table WHERE id=${row.table_id}::uuid`,
      )
    )[0];
    merchant = t?.merchant_id;
    store = t?.store_id;
  }
  await rawCheckRestaurantStaff(
    token,
    String(merchant),
    false,
    String(store),
  );
  return formatDomainRow(row);
}
