import "server-only";

import { and, asc, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";
import { staffSchedules as table } from "@/database/schema";
import type { z } from "@gorth-com/structure/cores/zod";
import { getDatabase } from "@/database";
import type {
  bulkStaffScheduleStatusInput,
  staffScheduleConflictInput,
} from "@/schemas/staff-schedule";
import { RestaurantError } from "@/lib/restaurant-error";
import {
  rawCheckMerchantMember,
  rawCheckMerchantPermission,
} from "@/services/merchant-access";

type StaffScheduleConflict = z.infer<typeof staffScheduleConflictInput>;

export async function hasStaffScheduleByMemberOverlap(
  input: Omit<StaffScheduleConflict, "storeId">,
  database: Pick<ReturnType<typeof getDatabase>, "select">,
) {
  const { merchantId, memberUserId, startsAt, endsAt, excludeId } = input;
  const rows = await database.select({ id: table.id }).from(table).where(and(
    eq(table.merchantId, merchantId), eq(table.memberUserId, memberUserId), ne(table.status, "cancelled"),
    lt(table.startsAt, new Date(endsAt)), gt(table.endsAt, new Date(startsAt)),
    excludeId ? ne(table.id, excludeId) : undefined,
  )).limit(1);
  return rows.length > 0;
}

export async function rawCheckStaffScheduleConflict(
  token: string,
  input: StaffScheduleConflict,
) {
  await rawCheckMerchantPermission(token, input.merchantId, [], input.storeId);
  await rawCheckMerchantMember(
    token,
    input.merchantId,
    input.memberUserId,
    input.storeId,
  );
  return {
    hasConflict: await hasStaffScheduleByMemberOverlap(input, getDatabase()),
  };
}

export async function rawUpdateStaffScheduleStatuses(
  token: string,
  { scheduleIds, status }: z.infer<typeof bulkStaffScheduleStatusInput>,
) {
  const ids = [...new Set(scheduleIds)];
  return getDatabase().transaction(async (tx) => {
    const locations = await tx.selectDistinct({ merchant_id: table.merchantId, store_id: table.storeId })
      .from(table).where(inArray(table.id, ids));
    for (const location of locations)
      await rawCheckMerchantPermission(
        token,
        String(location.merchant_id),
        [],
        String(location.store_id),
      );
    const merchants = [
      ...new Set(locations.map((location) => String(location.merchant_id))),
    ].sort();
    for (const merchant of merchants)
      await tx.select({ lock: sql`pg_advisory_xact_lock(hashtext(${merchant + ":schedule"}))` }).from(sql`(values (1)) as lock_scope(value)`);

    const rows = await tx.select({ id: table.id, merchant_id: table.merchantId, store_id: table.storeId,
      member_user_id: table.memberUserId, starts_at: table.startsAt, ends_at: table.endsAt, status: table.status,
    }).from(table).where(inArray(table.id, ids)).orderBy(asc(table.id)).for("update");
    if (rows.length !== ids.length) throw new RestaurantError("not_found", 404);
    let updated = 0;
    for (const row of rows) {
      const merchantId = String(row.merchant_id);
      if (
        !locations.some(
          (location) =>
            location.merchant_id === row.merchant_id &&
            location.store_id === row.store_id,
        )
      )
        throw new RestaurantError("version_conflict", 409);
      if (row.status === status) continue;

      const id = String(row.id);
      if (row.status === "cancelled" && status !== "cancelled") {
        const hasConflict = await hasStaffScheduleByMemberOverlap(
          {
            merchantId,
            memberUserId: String(row.member_user_id),
            startsAt: new Date(String(row.starts_at)).toISOString(),
            endsAt: new Date(String(row.ends_at)).toISOString(),
            excludeId: id,
          },
          tx,
        );
        if (hasConflict) throw new RestaurantError("shift_overlap", 409);
      }
      await tx.update(table).set({ status, version: sql`${table.version} + 1` }).where(eq(table.id, id));
      updated++;
    }
    return { updated };
  });
}
