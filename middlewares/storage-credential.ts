import type {MiddlewareHandler} from "hono";
import {verifyStorageReader} from "@/lib/backend-oauth";
import type { Binding } from "@/modules/utils/interface";
export function requireMediaStorageReader():MiddlewareHandler<Binding>{return async(c,next)=>{await verifyStorageReader(c.req.raw);await next();};}

