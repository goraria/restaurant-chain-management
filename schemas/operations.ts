import { z } from "@gorth-com/structure/cores/zod";
export const uuid = z.uuid();
export const tableInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    name: z.string().trim().min(1).max(100),
    seats: z.number().int().min(1).max(100),
  })
  .strict();
export const reservationInput = z
  .object({
    tableId: uuid,
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    guests: z.number().int().min(1).max(100),
  })
  .strict()
  .refine(
    (p) =>
      new Date(p.endsAt) > new Date(p.startsAt) &&
      new Date(p.endsAt).getTime() - new Date(p.startsAt).getTime() <= 86400000,
    "Invalid reservation interval",
  );
export const kitchenInput = z
  .object({ commerceOrderId: uuid, tableId: uuid.nullable().default(null) })
  .strict();
export const kitchenTransition = z
  .object({
    version: z.number().int().positive(),
    status: z.enum(["preparing", "ready", "served", "cancelled"]),
  })
  .strict();
