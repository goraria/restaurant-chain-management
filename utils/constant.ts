export const appGlobal = { name: "Gorth Restaurant" }

export const storefrontPublicPrefixes = [
  "/",
  "/search",
  "/review",
  "/product",
  "/category",
  "/store",
  "/menu",
  "/restaurant",
  "/booking",
  "/blog",
  "/gallery",
  "/about",
  "/contact",
  "/privacy",
  "/term",
  "/landing",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/code-error",
  "/search",
] as const

export const publicPrefixes = [...storefrontPublicPrefixes] as const
