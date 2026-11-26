import type {Context} from "hono";
import {publicMenuQuery} from "@/schemas/catalog";
import {rawPublicMenus as publicMenusServices} from "@/models/menu-collection";
import type {ApiEnv} from "@/utils/interface";
export async function actPublicMenus(c:Context<ApiEnv>){const p=publicMenuQuery.parse(c.req.query());return c.json({data:await publicMenusServices(p.store)});}

