import { it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import {
  QueryClient,
  QueryClientProvider,
} from "@gorth-com/primitive/cores/tanstack/query";
import { ProgressProvider } from "@gorth-com/primitive/cores/progress/react";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/manager",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    account: {
      id: "11111111-1111-4111-8111-111111111111",
      name: "Fixture",
      email: "fixture@example.invalid",
    },
    authenticated: true,
    loading: false,
    login: vi.fn(),
    logout: vi.fn(),
    refresh: vi.fn(),
  }),
}));
vi.mock("@/providers/restaurant", () => ({
  useRestaurant: () => ({
    merchantId: "11111111-1111-4111-8111-111111111111",
    storeId: "22222222-2222-4222-8222-222222222222",
    merchants: [
      {
        id: "11111111-1111-4111-8111-111111111111",
        name: "Fixture",
        role: "owner",
      },
    ],
    stores: [
      { id: "22222222-2222-4222-8222-222222222222", name: "Fixture store" },
    ],
    selectMerchant: vi.fn(),
    selectStore: vi.fn(),
    loading: false,
    error: null,
  }),
}));
import { restaurantPages } from "@/features/navigation/manifest";
import { RestaurantPage } from "@/features/navigation/page";
it.each(restaurantPages)(
  "renders the migrated route $path with the installed Primitive components",
  (spec) => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    try {
      const html = renderToString(
        createElement(
          QueryClientProvider,
          { client },
          createElement(
            ProgressProvider,
            {},
            createElement(RestaurantPage, {
              routePath: spec.path,
              params: {
                id: "33333333-3333-4333-8333-333333333333",
                information: [],
              },
            }),
          ),
        ),
      );
      expect(html).not.toContain("Module chưa được cấu hình.");
      expect(html).not.toContain("Không tìm thấy module.");
      expect(html.length).toBeGreaterThan(0);
    } finally {
      client.clear();
    }
  },
);
