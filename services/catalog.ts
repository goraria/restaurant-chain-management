import "server-only";
import { rawCommerceRequest } from "@/services/commerce-client";
import { rawPublicMenuCollection } from "@/models/menu-collection";
import type { z } from "@gorth-com/structure/cores/zod";
import type { catalogQuery } from "@/schemas/catalog";
import type {
  CatalogHome,
  CategorySummary,
  ProductDetail,
  ProductSummary,
  StoreDetail,
  StoreSummary,
} from "@/utils/restaurant-types";
import type { CommercePage } from "@/utils/commerce-types";
export async function rawListCategory(parent?: string | null) {
  const data = await rawCommerceRequest<CategorySummary[]>(
    "/storefront/category",
    { query: { business: "restaurant" } },
  );
  return parent ? data.filter((c) => c.parentId === parent) : data;
}
export async function rawListProduct(query: z.infer<typeof catalogQuery>) {
  const { collection, ...p } = query;
  const menu = collection
    ? await rawPublicMenuCollection(collection)
    : null;
  return rawCommerceRequest<CommercePage<ProductSummary>>(
    "/storefront/product",
    {
      query: {
        ...p,
        ...(menu
          ? { ids: menu.productIds.join(","), store: menu.storeId }
          : {}),
        business: "restaurant",
      },
      raw: true,
    },
  );
}
export async function rawGetCatalog() {
  return rawCommerceRequest<CatalogHome>("/storefront/catalog", {
    query: { business: "restaurant" },
  });
}
export async function rawGetCategory(id: string) {
  return rawCommerceRequest<
    (CategorySummary & { products: ProductSummary[] }) | null
  >("/storefront/category/" + encodeURIComponent(id), {
    query: { business: "restaurant" },
  });
}
export async function rawGetProduct(id: string) {
  return rawCommerceRequest<ProductDetail>(
    "/storefront/product/" + encodeURIComponent(id),
    { query: { business: "restaurant" } },
  );
}
export async function rawGetStore(id: string) {
  return rawCommerceRequest<StoreDetail>(
    "/storefront/store/" + encodeURIComponent(id),
    { query: { business: "restaurant" } },
  );
}
export async function rawListStore() {
  return rawCommerceRequest<StoreSummary[]>("/storefront/store", {
    query: { business: "restaurant" },
  });
}
