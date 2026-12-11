import type {Context} from "hono";
import {publicMenuQuery} from "@/schemas/catalog";
import {rawPublicMenus as publicMenusServices} from "@/models/menu-collection";
import type { Event } from "@/modules/utils/interface";
export async function actPublicMenus(c:Event){const p=publicMenuQuery.parse(c.req.query());return c.json({data:await publicMenusServices(p.store)});}

