import {
  rawCreateSellerProduct as createSellerProductServices,
  rawGetSellerContext as getSellerContextServices,
  rawListSellerProduct as listSellerProductServices,
} from "@/services/seller"
import { delegatedToken } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
export async function actGetSellerContext(context: Event) {
  try {
    return context.json(
      { data: await getSellerContextServices(await delegatedToken(context)) },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actListSellerProduct(context: Event) {
  try {
    return context.json(
      await listSellerProductServices(
        await delegatedToken(context),
        context.req.query()
      ),
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actCreateSellerProduct(context: Event) {
  try {
    return context.json(
      {
        data: await createSellerProductServices(
          await delegatedToken(context),
          await context.req.json()
        ),
      },
      201
    )
  } catch (error) {
    throw error
  }
}
