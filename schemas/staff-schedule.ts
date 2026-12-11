import { z } from "@gorth-com/structure/cores/zod";

export const staffScheduleConflictInput = z
  .object({
    merchantId: z.uuid(),
    storeId: z.uuid(),
    memberUserId: z.uuid(),
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    excludeId: z.uuid().optional(),
  })
  .strict()
  .refine(
    (input) => Date.parse(input.startsAt) < Date.parse(input.endsAt),
    "Invalid shift interval",
  );

export const bulkStaffScheduleStatusInput = z
  .object({
    scheduleIds: z.array(z.uuid()).min(1).max(50),
    status: z.enum(["scheduled", "confirmed", "completed", "cancelled"]),
  })
  .strict();
