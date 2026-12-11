import {
  rawCheckStaffScheduleConflict,
  rawUpdateStaffScheduleStatuses,
} from "@/models/staff-schedule";
import {
  bulkStaffScheduleStatusInput,
  staffScheduleConflictInput,
} from "@/schemas/staff-schedule";
import { delegatedToken } from "@/utils/controller";
import type { Event } from "@/modules/utils/interface";

export async function actCheckStaffScheduleConflict(context: Event) {
  const input = staffScheduleConflictInput.parse(await context.req.json());
  const data = await rawCheckStaffScheduleConflict(
    await delegatedToken(context),
    input,
  );
  return context.json({ data });
}

export async function actUpdateStaffScheduleStatuses(context: Event) {
  const input = bulkStaffScheduleStatusInput.parse(await context.req.json());
  const data = await rawUpdateStaffScheduleStatuses(
    await delegatedToken(context),
    input,
  );
  return context.json({ data });
}
