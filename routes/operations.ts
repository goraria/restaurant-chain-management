import { Hono } from "hono";
import { requireAuth } from "@/middlewares/auth";
import * as controller from "@/controllers/operations";
import { actListOperationPage, actGetOperation } from "@/controllers/operation-query";
export const operationRoutes = new Hono();
operationRoutes.get("/:resource/page", requireAuth(), actListOperationPage);
operationRoutes.get("/:resource/:id", requireAuth(), actGetOperation);
operationRoutes.get("/table", requireAuth(), controller.actListTables);
operationRoutes.post("/table", requireAuth(), controller.actCreateTable);
operationRoutes.get("/reservation", requireAuth(), controller.actListReservations);
operationRoutes.post("/reservation", requireAuth(), controller.actReserveTable);
operationRoutes.get("/kitchen", requireAuth(), controller.actListKitchen);
operationRoutes.post("/kitchen", requireAuth(), controller.actCreateKitchenTicket);
operationRoutes.patch(
  "/kitchen/:id",
  requireAuth(),
  controller.actTransitionKitchen,
);
