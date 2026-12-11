import { z } from "@gorth-com/structure/cores/zod";
export const availabilityInput = z
  .object({
    storeId: z.uuid(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    guests: z.coerce.number().int().min(1).max(100),
  })
  .strict()
  .refine(
    (p) =>
      Date.parse(p.endsAt) > Date.parse(p.startsAt) &&
      Date.parse(p.endsAt) - Date.parse(p.startsAt) <= 28800000,
    "Invalid interval",
  );
export const bookingStateInput = z
  .object({
    version: z.number().int().positive(),
    status: z.enum(["cancelled", "seated", "completed", "no_show"]),
  })
  .strict();
export const tableUpdateInput = z
  .object({
    version: z.number().int().positive(),
    name: z.string().trim().min(1).max(100),
    seats: z.number().int().min(1).max(100),
    active: z.number().int().min(0).max(1),
  })
  .strict();

export const bulkTableStatusInput = z
  .object({
    tableIds: z.array(z.uuid()).min(1).max(50),
    status: z.enum(["available", "maintenance", "outOfOrder"]),
  })
  .strict();

export const bulkReservationStatusInput = z
  .object({
    reservationIds: z.array(z.uuid()).min(1).max(50),
    status: z.enum(["cancelled", "seated", "completed", "no_show", "noShow"]),
  })
  .strict();
