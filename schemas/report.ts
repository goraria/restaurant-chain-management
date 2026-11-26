import { z } from "@gorth-com/structure/cores/zod";
export const staffReportQuery = z
  .object({
    merchantId: z.uuid(),
    storeId: z.uuid(),
    q: z.string().max(200).default(""),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(10000).default(0),
  })
  .strict();
