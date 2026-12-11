import "server-only";
import { resolvePlatformOrigin } from "@/services/platform-service";
import { requester } from "@gorth-com/structure/utils/requester";
import { isProduction } from "@/utils/environment";
import { RestaurantError } from "@/lib/restaurant-error";
export async function rawCommerceRequest<T = unknown>(
  path: string,
  options: {
    token?: string;
    body?: unknown;
    query?: unknown;
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    raw?: boolean;
  } = {},
): Promise<T> {
  const commerceOrigin = await resolvePlatformOrigin("commerce");
  if (!commerceOrigin)
    throw new RestaurantError("commerce_not_configured", 503);
  const base = new URL(commerceOrigin);
  if (
    base.username ||
    base.password ||
    base.search ||
    base.hash ||
    base.pathname !== "/" ||
    (base.protocol !== "https:" &&
      (isProduction ||
        base.protocol !== "http:" ||
        !["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)))
  )
    throw new RestaurantError("invalid_commerce_configuration", 503);
  const url = new URL("/commerce" + path, base);
  if (options.query && typeof options.query === "object")
    for (const [k, v] of Object.entries(options.query))
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  try {
    const response = await requester<unknown>({
      url,
      method: options.method ?? "GET",
      headers: options.token
        ? { authorization: "Bearer " + options.token }
        : {},
      body: options.body,
      cache: "no-store",
      redirect: "manual",
      acceptStatus: () => true,
    });
    const body = response.data as { data?: T; error?: string };
    if (response.status < 200 || response.status >= 300)
      throw new RestaurantError(
        body?.error ?? "commerce_request_failed",
        response.status,
      );
    return (
      options.raw
        ? body
        : body && typeof body === "object" && Object.hasOwn(body, "data")
          ? body.data
          : body
    ) as T;
  } catch (e) {
    if (e instanceof RestaurantError) throw e;
    throw new RestaurantError("commerce_unavailable", 503);
  }
}
