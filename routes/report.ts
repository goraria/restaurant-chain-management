import { Hono } from "hono";
import { requireAuth } from "@/middlewares/auth";
import { actStaffReport, actRecipeCost } from "@/controllers/report";
export const reportRoutes = new Hono();
reportRoutes.get("/staff", requireAuth(), actStaffReport);
reportRoutes.get("/recipe/:id", requireAuth(), actRecipeCost);
