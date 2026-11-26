import "server-only"
import { rawCommerceRequest } from "@/services/commerce-client"
import { rawGetOrganizationAuthority, rawOrganizationRequest } from "@/services/organization"
import { RestaurantError } from "@/lib/restaurant-error"
import { type CommerceMerchant, type CommerceStore } from "@/utils/commerce-types"

async function listAuthorizedMerchantStores(token: string, merchantId: string) {
  const stores: CommerceStore[] = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const page = await rawCommerceRequest<CommerceStore[]>(
      "/merchant/" + merchantId + "/store",
      { token, query: { limit: 100, offset } },
    );
    stores.push(...page);
    if (page.length < 100) return stores;
  }
  throw new RestaurantError("store_directory_limit", 503);
}

export async function rawCheckMerchantPermission(
  token: string,
  merchantId: string,
  roles?: readonly string[],
  storeId?: string,
) {
  const [merchants, authority] = await Promise.all([
    rawCommerceRequest<CommerceMerchant[]>("/merchant", {
      token,
      query: { merchantId },
    }),
    rawGetOrganizationAuthority(token),
  ]);
  const merchant = merchants.find(
    (m) =>
      m.id === merchantId && m.status === "active" && !!m.sso_organization_id,
  );
  if (!merchant) throw new RestaurantError("merchant_permission_required", 403);
  const grants = authority.authorization_details.filter(
    (g) => g.organization_id === merchant.sso_organization_id,
  );
  const canManage = grants.some(
    (g) => !g.team_id && g.actions.some((a) => ["*", "manage"].includes(a)),
  );
  const actions =
    roles === undefined
      ? null
      : roles.length
        ? roles.map((r) => (r === "support" ? "order" : r) + ":write")
        : ["manage"];
  const permitted = (g: (typeof grants)[number]) =>
    !actions ||
    g.actions.some((a) => a === "*" || a === "manage" || actions.includes(a));
  if (!grants.some(permitted))
    throw new RestaurantError("merchant_permission_required", 403);
  const stores = await listAuthorizedMerchantStores(token, merchantId);
  const allowedStoreIds = stores
    .filter(
      (s) =>
        canManage ||
        grants.some((g) => g.team_id === s.sso_team_id && permitted(g)),
    )
    .map((s) => s.id);
  if (storeId && !allowedStoreIds.includes(storeId))
    throw new RestaurantError("store_not_found", 404);
  const manageStoreIds = stores
    .filter(
      (s) =>
        canManage ||
        grants.some(
          (g) =>
            g.team_id === s.sso_team_id &&
            g.actions.some((a) => a === "manage" || a === "*"),
        ),
    )
    .map((s) => s.id);
  return {
    ...merchant,
    canManage,
    allowedStoreIds,
    manageStoreIds,
    subject: authority.subject,
  };
}

export async function rawCheckMerchantStore(
  token: string,
  merchantId: string,
  storeId: string,
) {
  await rawCheckMerchantPermission(token, merchantId, undefined, storeId);
}

export async function rawCheckPublicRestaurantStore(storeId: string) {
  return rawCommerceRequest<{ id: string; merchantId: string }>(
    "/storefront/store/" + encodeURIComponent(storeId),
    { query: { business: "restaurant" } },
  );
}

export async function rawListMerchantMember(
  token: string,
  merchantId: string,
  storeId?: string,
) {
  const merchant = await rawCheckMerchantPermission(
    token,
    merchantId,
    [],
    storeId,
  );
  const teams = await rawOrganizationRequest<Array<{ id: string }>>(
    token,
    "team",
    { organizationId: merchant.sso_organization_id },
  );
  const stores = await listAuthorizedMerchantStores(token, merchantId);
  const allowedTeams = teams.filter((t) =>
    stores.some(
      (s) =>
        s.sso_team_id === t.id &&
        (!storeId || s.id === storeId) &&
        merchant.allowedStoreIds.includes(s.id),
    ),
  );
  const teamMembers = (
    await Promise.all(
      allowedTeams.map((t) =>
        rawOrganizationRequest<Array<{ userId: string; role?: string }>>(
          token,
          "team-member",
          { teamId: t.id },
        ),
      ),
    )
  ).flat();
  const ids = new Set(teamMembers.map((m) => m.userId));
  const members = [] as Array<{ user_id: string; name: string; role: string }>;
  for (let offset = 0; offset < 1000; offset += 100) {
    const page = await rawOrganizationRequest<{
      members: Array<{ userId: string; role: string; user: { name: string } }>;
      total: number;
    }>(token, "member", {
      organizationId: merchant.sso_organization_id,
      limit: 100,
      offset,
    });
    for (const m of page.members)
      if (ids.has(m.userId))
        members.push({
          user_id: m.userId,
          name: m.user.name,
          role:
            teamMembers.find((t) => t.userId === m.userId)?.role ?? "member",
        });
    if (offset + page.members.length >= page.total) return members;
  }
  throw new RestaurantError("member_directory_limit", 503);
}

export async function rawCheckMerchantMember(
  token: string,
  merchantId: string,
  userId: string,
  storeId?: string,
) {
  if (
    !(await rawListMerchantMember(token, merchantId, storeId)).some(
      (m) => m.user_id === userId,
    )
  )
    throw new RestaurantError("member_not_found", 404);
}

export async function rawCheckRestaurantStaff(
  token: string,
  merchantId: string,
  manage = false,
  storeId?: string,
) {
  return rawCheckMerchantPermission(
    token,
    merchantId,
    manage ? [] : ["fulfillment"],
    storeId,
  );
}
