import "server-only";
import { sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { rawCheckMerchantPermission, rawListMerchantMember } from "@/services/merchant-access"
import { rawCommerceRequest } from "@/services/commerce-client";
import { rawGetHospitality } from "@/models/dining-session";
import { RestaurantError } from "@/lib/restaurant-error";
import type { z } from "@gorth-com/structure/cores/zod";
import type { staffReportQuery } from "@/schemas/report";
export async function rawStaffReport(
  token: string,
  p: z.infer<typeof staffReportQuery>,
) {
  await rawCheckMerchantPermission(token, p.merchantId, [], p.storeId);
  const members = await rawListMerchantMember(
    token,
    p.merchantId,
    p.storeId,
  );
  const metrics = await getDatabase().execute(
    sql`WITH shifts AS(SELECT member_user_id,count(*)::int AS shifts FROM staff_schedule WHERE merchant_id=${p.merchantId}::uuid AND store_id=${p.storeId}::uuid AND starts_at>=now()-interval '30 days' AND status<>'cancelled' GROUP BY member_user_id),hours AS(SELECT member_user_id,sum(greatest(extract(epoch FROM(checked_out_at-checked_in_at))/60-break_minutes,0))::int AS minutes FROM staff_attendance WHERE merchant_id=${p.merchantId}::uuid AND store_id=${p.storeId}::uuid AND work_date>=current_date-30 AND checked_in_at IS NOT NULL AND checked_out_at IS NOT NULL GROUP BY member_user_id),done AS(SELECT assignee_id,count(*)::int AS completed FROM service_task WHERE merchant_id=${p.merchantId}::uuid AND store_id=${p.storeId}::uuid AND status='done' AND assignee_id IS NOT NULL GROUP BY assignee_id) SELECT coalesce(s.member_user_id,h.member_user_id,d.assignee_id) AS id,coalesce(s.shifts,0)::int AS shifts,coalesce(h.minutes,0)::int AS minutes,coalesce(d.completed,0)::int AS completed FROM shifts s FULL JOIN hours h ON h.member_user_id=s.member_user_id FULL JOIN done d ON d.assignee_id=coalesce(s.member_user_id,h.member_user_id)`,
  );
  const byId = new Map(metrics.map((row) => [String(row.id), row]));
  const data = members
    .map((m) => ({
      id: m.user_id,
      name: m.name ?? m.user_id,
      role: m.role,
      shifts: 0,
      minutes: 0,
      completed: 0,
      ...byId.get(m.user_id),
    }))
    .filter((m) => m.name.toLowerCase().includes(p.q.toLowerCase()));
  return { data: data.slice(p.offset, p.offset + p.limit), total: data.length };
}
export async function rawRecipeCost(token: string, id: string) {
  const recipe = await rawGetHospitality(token, "recipe", id);
  await rawCheckMerchantPermission(token, String(recipe.merchantId), [
    "inventory",
    "finance",
  ]);
  const ingredients = recipe.ingredients as Array<{
    ingredientVariantId: string;
    quantity: string;
    unit: string;
  }>;
  if (!ingredients.length)
    return {
      currency: null,
      totalMinor: 0,
      perServingMinor: 0,
      ingredients: [],
    };
  const prices = await rawCommerceRequest<
    Array<{
      id: string;
      unit: string | null;
      currency: string;
      unitCostMinor: string | number | null;
    }>
  >("/merchant/" + recipe.merchantId + "/cost", {
    token,
    query: { ids: ingredients.map((i) => i.ingredientVariantId).join(",") },
  });
  let total = 0n,
    complete = true;
  const currency = prices[0]?.currency ?? null;
  const result = ingredients.map((i) => {
    const p = prices.find((p) => p.id === i.ingredientVariantId);
    if (
      !p ||
      p.unitCostMinor === null ||
      !p.unit ||
      p.unit.trim().toLowerCase() !== i.unit.trim().toLowerCase()
    ) {
      complete = false;
      return {
        ...i,
        costMinor: null,
        reason: !p?.unit
          ? "unit_not_configured"
          : p.unitCostMinor === null
            ? "no_received_cost"
            : "unit_mismatch",
      };
    }
    const [whole, decimals = ""] = i.quantity.split(".");
    const micro =
      BigInt(whole!) * 1000000n + BigInt(decimals.padEnd(6, "0").slice(0, 6));
    const cost = (micro * BigInt(p.unitCostMinor) + 500000n) / 1000000n;
    total += cost;
    if (total > 1000000000000n)
      throw new RestaurantError("recipe_cost_limit", 422);
    if (p.currency !== currency)
      throw new RestaurantError("recipe_currency_mismatch", 422);
    return { ...i, costMinor: Number(cost) };
  });
  const servings = BigInt(Number(recipe.servings));
  return {
    currency,
    totalMinor: complete ? Number(total) : null,
    perServingMinor: complete
      ? Number((total + servings / 2n) / servings)
      : null,
    ingredients: result,
  };
}
