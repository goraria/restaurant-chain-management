import type { Context } from "hono";
import { z } from "@gorth-com/structure/cores/zod";
import {
  hospitalityResource,
  hospitalityQuery,
  hospitalityMutation,
  hospitalityInputs,
  versionInput,
  seatingOrderInput,
} from "@/schemas/hospitality";
import {
  rawListHospitality as listHospitalityServices,
  rawGetHospitality as getHospitalityServices,
  rawSaveHospitality as saveHospitalityServices,
  rawDeleteHospitality as deleteHospitalityServices,
  rawLinkSeatingOrder as linkSeatingOrderServices,
  rawCloseSeating as closeSeatingServices,
} from "@/models/dining-session";
import { delegatedToken, externalUserId, parameter } from "@/utils/controller";
import type { ApiEnv } from "@/utils/interface";
export async function actListHospitality(c: Context<ApiEnv>) {
  return c.json(
    await listHospitalityServices(
      await delegatedToken(c),
      hospitalityResource.parse(parameter(c, "resource")),
      hospitalityQuery.parse(c.req.query()),
    ),
  );
}
export async function actGetHospitality(c: Context<ApiEnv>) {
  return c.json({
    data: await getHospitalityServices(
      await delegatedToken(c),
      hospitalityResource.parse(parameter(c, "resource")),
      z.uuid().parse(parameter(c, "id")),
    ),
  });
}
export async function actSaveHospitality(c: Context<ApiEnv>) {
  const p = hospitalityMutation.parse(await c.req.json()),
    resource = hospitalityResource.parse(parameter(c, "resource"));
  return c.json({
    data: await saveHospitalityServices(
      await delegatedToken(c),
      externalUserId(c),
      resource,
      hospitalityInputs[resource].parse(p.data),
      c.req.param("id") ? z.uuid().parse(parameter(c, "id")) : undefined,
      p.version,
    ),
  });
}
export async function actDeleteHospitality(c: Context<ApiEnv>) {
  const p = versionInput.parse(await c.req.json());
  return c.json({
    data: await deleteHospitalityServices(
      await delegatedToken(c),
      hospitalityResource.parse(parameter(c, "resource")),
      z.uuid().parse(parameter(c, "id")),
      p.version,
    ),
  });
}
export async function actLinkSeatingOrder(c: Context<ApiEnv>) {
  const p = seatingOrderInput.parse(await c.req.json());
  return c.json({
    data: await linkSeatingOrderServices(
      await delegatedToken(c),
      externalUserId(c),
      z.uuid().parse(parameter(c, "id")),
      p.commerceOrderId,
    ),
  });
}
export async function actCloseSeating(c: Context<ApiEnv>) {
  const p = versionInput.parse(await c.req.json());
  return c.json({
    data: await closeSeatingServices(
      await delegatedToken(c),
      z.uuid().parse(parameter(c, "id")),
      p.version,
    ),
  });
}
