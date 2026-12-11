import { z } from "@gorth-com/structure/cores/zod";
import { staffReportQuery } from "@/schemas/report";
import {
  rawStaffReport as staffReportServices,
  rawRecipeCost as recipeCostServices,
} from "@/services/report";
import { delegatedToken, parameter } from "@/utils/controller";
import type { Event } from "@/modules/utils/interface";
export async function actStaffReport(c: Event) {
  return c.json(
    await staffReportServices(
      await delegatedToken(c),
      staffReportQuery.parse(c.req.query()),
    ),
  );
}
export async function actRecipeCost(c: Event) {
  return c.json({
    data: await recipeCostServices(
      await delegatedToken(c),
      z.uuid().parse(parameter(c, "id")),
    ),
  });
}
