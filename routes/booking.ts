import { Hono } from "hono";
import { requireAuth } from "@/middlewares/auth";
import * as controller from "@/controllers/booking";
import { actPublicMenus } from "@/controllers/menu-publication";
export const bookingRoutes = new Hono();
bookingRoutes.get("/menu-collection", actPublicMenus);
bookingRoutes.get("/table/availability", controller.actTableAvailability);
bookingRoutes.patch(
  "/table/bulk-update-status",
  requireAuth(),
  controller.actUpdateDiningTableStatuses,
);
bookingRoutes.patch(
  "/reservation/bulk-update-status",
  requireAuth(),
  controller.actUpdateReservationStatuses,
);
bookingRoutes.get("/content", controller.actPublicContent);
bookingRoutes.get("/booking", requireAuth(), controller.actListBooking);
bookingRoutes.post("/booking", requireAuth(), controller.actCreateBooking);
bookingRoutes.patch("/booking/:id", requireAuth(), controller.actUpdateBooking);
bookingRoutes.patch(
  "/operation/table/:id",
  requireAuth(),
  controller.actUpdateDiningTable,
);
