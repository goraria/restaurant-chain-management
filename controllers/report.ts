import type { Context } from "hono";
import { z } from "@gorth-com/structure/cores/zod";
import { staffReportQuery } from "@/schemas/report";
import {
  rawStaffReport as staffReportServices,
  rawRecipeCost as recipeCostServices,
} from "@/services/report";
import { delegatedToken, parameter } from "@/utils/controller";
import type { ApiEnv } from "@/utils/interface";
export async function actStaffReport(c: Context<ApiEnv>) {
  return c.json(
    await staffReportServices(
      await delegatedToken(c),
      staffReportQuery.parse(c.req.query()),
    ),
  );
}
export async function actRecipeCost(c: Context<ApiEnv>) {
  return c.json({
    data: await recipeCostServices(
      await delegatedToken(c),
      z.uuid().parse(parameter(c, "id")),
    ),
  });
}
