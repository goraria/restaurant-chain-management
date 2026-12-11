import { BusinessServicePanel } from "@/features/business/service"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { rawReadAppIdentity } from "@/models/session"
import { canManageApplication } from "@/utils/admin-access"

export default async function Page({ params }: { params: Promise<{ route: string }> }) {
  const { route: domain } = await params
  const identity = await rawReadAppIdentity(await headers())
  if (!identity) redirect("/auth/sign-in")
  if (!canManageApplication(identity.user.role)) redirect("/")
  if (!["notification", "resource", "discovery", "media", "payment", "billing", "insight"].includes(domain)) notFound()
  return <BusinessServicePanel domain={domain} />
}
