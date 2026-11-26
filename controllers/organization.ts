import type { Context } from "hono";
import type { SessionEnv } from "@/middlewares/session";
import {
  rawGetOrganizationContext as getOrganizationContextServices,
  rawSetOrganizationContext as setOrganizationContextServices,
  rawOrganizationRequest as organizationRequestServices,
} from "@/services/organization";
import { staffDirectoryInput } from "@/schemas/organization";
import { rawListMerchantMember as listMerchantMemberServices } from "@/services/merchant-access"
export async function actGetOrganizationContext(c: Context<SessionEnv>) {
  const actor = c.get("credentials");
  return c.json(
    {
      data: await getOrganizationContextServices(
        actor.credentials.accessToken,
        actor.subject,
      ),
    },
    200,
  );
}
export async function actSetOrganizationContext(c: Context<SessionEnv>) {
  const actor = c.get("credentials");
  return c.json(
    {
      data: await setOrganizationContextServices(
        actor.credentials.accessToken,
        actor.subject,
        await c.req.json(),
      ),
    },
    200,
  );
}
export async function actOrganizationRequest(c: Context<SessionEnv>) {
  return c.json(
    {
      data: await organizationRequestServices(
        c.get("credentials").credentials.accessToken,
        c.req.param("operation")!,
        c.req.method === "GET" ? c.req.query() : await c.req.json(),
        c.req.method as "GET" | "POST",
      ),
    },
    200,
  );
}
export async function actListMerchantMember(c: Context<SessionEnv>) {
  const p = staffDirectoryInput.parse(c.req.query());
  const members = await listMerchantMemberServices(
    c.get("credentials").credentials.accessToken,
    p.merchantId,
    p.storeId,
  );
  return c.json(
    {
      data: members.map((m) => ({ id: m.user_id, name: m.name, role: m.role })),
    },
    200,
  );
}
