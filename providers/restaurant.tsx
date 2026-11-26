"use client";
import { createContext, useContext, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRestaurantQuery } from "@/queries/workspace";
import {
  useOrganizationContext,
  useOrganizationMutation,
} from "@/queries/organization";
interface Merchant {
  id: string;
  name: string;
  sso_organization_id: string | null;
  currency: string;
}
interface Store {
  id: string;
  name: string;
  code: string;
  sso_team_id: string | null;
}
interface RestaurantContextValue {
  merchants: Merchant[];
  stores: Store[];
  merchantId: string;
  storeId: string;
  selectMerchant: (id: string) => void;
  selectStore: (id: string) => void;
  loading: boolean;
  error: Error | null;
}
const RestaurantContext = createContext<RestaurantContextValue | null>(null);
function AccountRestaurantProvider({ children }: { children: ReactNode }) {
  const selection = useOrganizationContext(),
    mutation = useOrganizationMutation();
  const merchants = useRestaurantQuery<Merchant[]>(
    "/commerce/merchant",
    { organizationId: selection.data?.selected.organizationId ?? undefined },
    { enabled: !!selection.data?.selected.organizationId },
  );
  const merchantId =
    merchants.data?.find(
      (m) => m.sso_organization_id === selection.data?.selected.organizationId,
    )?.id ?? "";
  const stores = useRestaurantQuery<Store[]>(
    "/commerce/merchant/" + merchantId + "/store",
    {
      limit: 100,
      offset: 0,
      teamId: selection.data?.selected.teamId ?? undefined,
    },
    { enabled: !!merchantId },
  );
  const storeId =
    stores.data?.find((s) => s.sso_team_id === selection.data?.selected.teamId)
      ?.id ?? "";
  return (
    <RestaurantContext.Provider
      value={{
        merchants: merchants.data ?? [],
        stores: stores.data ?? [],
        merchantId,
        storeId,
        selectMerchant: (id) => {
          const merchant = merchants.data?.find((m) => m.id === id);
          if (merchant?.sso_organization_id)
            mutation.mutate({
              operation: "context",
              body: {
                organizationId: merchant.sso_organization_id,
                teamId: null,
              },
            });
        },
        selectStore: (id) => {
          const store = stores.data?.find((s) => s.id === id);
          if (store?.sso_team_id)
            mutation.mutate({
              operation: "context",
              body: {
                organizationId: selection.data?.selected.organizationId,
                teamId: store.sso_team_id,
              },
            });
        },
        loading: selection.isLoading || merchants.isLoading || stores.isLoading,
        error: selection.error ?? merchants.error ?? stores.error,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}
export function RestaurantProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  return (
    <AccountRestaurantProvider key={auth.account?.id ?? "guest"}>
      {children}
    </AccountRestaurantProvider>
  );
}
export function useRestaurant() {
  const context = useContext(RestaurantContext);
  if (!context) throw Error("RestaurantProvider required");
  return context;
}
