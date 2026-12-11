import type {Context} from "hono";
import {storageCredentialRequest} from "@/schemas/storage-credential";
import {rawGetStorageCredential as getStorageCredentialServices} from "@/services/storage-credential";
import type { Event } from "@/modules/utils/interface";
export async function actGetStorageCredential(c:Event){const p=storageCredentialRequest.parse(await c.req.json());c.header("Cache-Control","private, no-store");c.header("Pragma","no-cache");return c.json(getStorageCredentialServices(p.bucketName));}

