import { rawListResourceManagement as listAdminResourceServices } from "@/services/management"
import { parameter,delegatedToken } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
export async function actListAdminResource(context: Event) {
  try {
    return context.json(
      await listAdminResourceServices(
        parameter(context, "resource"),
        context.req.query(),
        await delegatedToken(context)
      ),
      200
    )
  } catch (error) {
    throw error
  }
}
