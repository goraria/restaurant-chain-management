import { Hono } from "hono";
import {
  actCheckStaffScheduleConflict,
  actUpdateStaffScheduleStatuses,
} from "@/controllers/staff-schedule";
import { requireAuth } from "@/middlewares/auth";

export const staffScheduleRoutes = new Hono();
staffScheduleRoutes.post(
  "/check-conflict",
  requireAuth(),
  actCheckStaffScheduleConflict,
);
staffScheduleRoutes.patch(
  "/bulk-update-status",
  requireAuth(),
  actUpdateStaffScheduleStatuses,
);
