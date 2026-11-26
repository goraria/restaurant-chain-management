import type { Context } from "hono";
import { z } from "@gorth-com/structure/cores/zod";
import { operationResource, operationPage } from "@/schemas/operation-query";
import {
  rawListOperationPage as listOperationPageServices,
  rawGetOperation as getOperationServices,
} from "@/services/operation-query";
import { delegatedToken, parameter } from "@/utils/controller";
import type { ApiEnv } from "@/utils/interface";
export async function actListOperationPage(c: Context<ApiEnv>) {
  return c.json(
    await listOperationPageServices(
      await delegatedToken(c),
      operationResource.parse(parameter(c, "resource")),
      operationPage.parse(c.req.query()),
    ),
  );
}
export async function actGetOperation(c: Context<ApiEnv>) {
  return c.json({
    data: await getOperationServices(
      await delegatedToken(c),
      operationResource.parse(parameter(c, "resource")),
      z.uuid().parse(parameter(c, "id")),
    ),
  });
}
