import { z } from "@gorth-com/structure/cores/zod";
export const catalogQuery = z
  .object({
    query: z.string().max(160).default(""),
    category: z.string().max(180).optional(),
    store: z.string().max(180).optional(),
    sort: z
      .enum(["newest", "popular", "price_asc", "price_desc"])
      .default("newest"),
    limit: z.coerce.number().int().min(1).max(100).default(24),
    offset: z.coerce.number().int().min(0).max(10000).default(0),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    collection: z.uuid().optional(),
  })
  .strict();
export const publicMenuQuery = z
  .object({
    store: z
      .string()
      .regex(/^[a-z0-9-]{1,180}$/)
      .optional(),
  })
  .strict();
