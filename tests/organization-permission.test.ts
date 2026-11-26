import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ commerce: vi.fn(), authority: vi.fn() }));
vi.mock("@/database", () => ({ getDatabase: vi.fn() }));
vi.mock("@/services/commerce-client", () => ({
  rawCommerceRequest: mocks.commerce,
}));
vi.mock("@/services/organization", () => ({
  rawGetOrganizationAuthority: mocks.authority,
  rawOrganizationRequest: vi.fn(),
}));
import { rawCheckMerchantPermission, rawCheckRestaurantStaff } from "@/services/merchant-access"
beforeEach(() => {
  mocks.commerce.mockImplementation(async (path: string) =>
    path === "/merchant"
      ? [
          {
            id: "business",
            sso_organization_id: "org",
            status: "active",
            role: "owner",
          },
        ]
      : [
          { id: "a", sso_team_id: "team-a" },
          { id: "b", sso_team_id: "team-b" },
        ],
  );
  mocks.authority.mockResolvedValue({
    subject: "user",
    authorization_details: [
      {
        organization_id: "org",
        team_id: "team-a",
        actions: ["profile:read", "manage"],
      },
      { organization_id: "org", team_id: "team-b", actions: ["profile:read"] },
    ],
  });
});
it("lets the same user manage one branch and remain a member in another", async () => {
  expect(
    await rawCheckMerchantPermission("token", "business", [], "a"),
  ).toMatchObject({ canManage: false, allowedStoreIds: ["a"] });
  await expect(
    rawCheckMerchantPermission("token", "business", [], "b"),
  ).rejects.toMatchObject({ status: 404 });
});
it("permits an org owner/admin across every branch without team membership", async () => {
  mocks.authority.mockResolvedValue({
    subject: "user",
    authorization_details: [{ organization_id: "org", actions: ["*"] }],
  });
  expect(
    await rawCheckRestaurantStaff("token", "business", true, "b"),
  ).toMatchObject({ canManage: true, allowedStoreIds: ["a", "b"] });
});
it("does not treat a legacy Commerce role or local app role as authority", async () => {
  mocks.authority.mockResolvedValue({
    subject: "user",
    authorization_details: [],
  });
  await expect(
    rawCheckMerchantPermission("token", "business"),
  ).rejects.toMatchObject({ status: 403 });
});
it("does not grant floor/kitchen writes to a profile-only member", async () => {
  await expect(
    rawCheckRestaurantStaff("token", "business", false, "b"),
  ).rejects.toMatchObject({ status: 404 });
});
it("checks later branch pages for an owner without silently truncating access", async () => {
  mocks.authority.mockResolvedValue({
    subject: "user",
    authorization_details: [{ organization_id: "org", actions: ["*"] }],
  });
  mocks.commerce.mockImplementation(
    async (path: string, options: { query?: { offset?: number } }) => {
      if (path === "/merchant")
        return [
          { id: "business", sso_organization_id: "org", status: "active" },
        ];
      return options.query?.offset === 100
        ? [{ id: "later", sso_team_id: "team-later" }]
        : Array.from({ length: 100 }, (_, i) => ({
            id: "branch-" + i,
            sso_team_id: "team-" + i,
          }));
    },
  );
  expect(
    await rawCheckRestaurantStaff("token", "business", true, "later"),
  ).toMatchObject({ canManage: true });
  expect(mocks.commerce).toHaveBeenCalledWith(
    "/merchant/business/store",
    expect.objectContaining({ query: { limit: 100, offset: 100 } }),
  );
});
