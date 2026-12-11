import {
  rawGetCatalog as getCatalogServices,
  rawGetCategory as getCategoryServices,
  rawGetProduct as getProductServices,
  rawGetStore as getStoreServices,
  rawListCategory as listCategoryServices,
  rawListProduct as listProductServices,
  rawListStore as listStoreServices,
} from "@/services/catalog"
import { parameter } from "@/utils/controller"
import type { Event } from "@/modules/utils/interface"
import {catalogQuery} from "@/schemas/catalog"
export async function actGetCatalog(context: Event) {
  try {
    return context.json({ data: await getCatalogServices() }, 200)
  } catch (error) {
    throw error
  }
}
export async function actListCategory(context: Event) {
  try {
    return context.json(
      { data: await listCategoryServices(context.req.query("parent") ?? null) },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actGetCategory(context: Event) {
  try {
    return context.json(
      { data: await getCategoryServices(parameter(context, "slug")) },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actListProduct(context: Event) {
  try {
    return context.json(await listProductServices(catalogQuery.parse(context.req.query())), 200)
  } catch (error) {
    throw error
  }
}
export async function actGetProduct(context: Event) {
  try {
    return context.json(
      { data: await getProductServices(parameter(context, "slug")) },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actGetStore(context: Event) {
  try {
    return context.json(
      { data: await getStoreServices(parameter(context, "slug")) },
      200
    )
  } catch (error) {
    throw error
  }
}
export async function actListStore(context: Event) {
  try {
    return context.json({ data: await listStoreServices() }, 200)
  } catch (error) {
    throw error
  }
}
