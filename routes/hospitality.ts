import { Hono } from "hono";
import { requireAuth } from "@/middlewares/auth";
import * as controller from "@/controllers/hospitality";
export const hospitalityRoutes = new Hono();
hospitalityRoutes.get("/:resource", requireAuth(), controller.actListHospitality);
hospitalityRoutes.post("/:resource", requireAuth(), controller.actSaveHospitality);
hospitalityRoutes.get(
  "/:resource/:id",
  requireAuth(),
  controller.actGetHospitality,
);
hospitalityRoutes.put(
  "/:resource/:id",
  requireAuth(),
  controller.actSaveHospitality,
);
hospitalityRoutes.delete(
  "/:resource/:id",
  requireAuth(),
  controller.actDeleteHospitality,
);
hospitalityRoutes.post(
  "/seating/:id/order",
  requireAuth(),
  controller.actLinkSeatingOrder,
);
hospitalityRoutes.post(
  "/seating/:id/close",
  requireAuth(),
  controller.actCloseSeating,
);
