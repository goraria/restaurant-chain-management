import { formatApiPath as formatApiPathForDomains } from "@gorth-com/structure/utils/formatter";
import type { AuthUser, AuthUserStatus, SsoAuthUserClaims, SsoAuthUser } from "@/modules/utils/interface"

export function formatDomainRow(row:Record<string,unknown>) {
 return Object.fromEntries(Object.entries(row).map(([key,value])=>[key.replace(/_([a-z])/g,(_,c:string)=>c.toUpperCase()),value instanceof Date?value.toISOString():value]));
}


const internalApiDomains = new Set(["health"])

const externalApiDomains = new Set([
  "billing",
  "discovery",
  "insight",
  "media",
  "notification",
  "payment",
  "resource",
  "commerce",
])

// Canonicalize dynamic same-origin query and mutation paths.
export function formatApiPath(path: string) {
  return formatApiPathForDomains(path, internalApiDomains, externalApiDomains);
}
