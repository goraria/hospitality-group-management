import { Hono } from "hono";
import { requireAppSession, type SessionEnv } from "@/middlewares/session";
import { actGetCurrentUser, actGetReservation, actListProperties, actListReservations } from "@/controllers/hospitality";

export const hospitalityRoutes = new Hono<SessionEnv>();
hospitalityRoutes.get("/user/me", requireAppSession(), actGetCurrentUser);
hospitalityRoutes.get("/property", requireAppSession(), actListProperties);
hospitalityRoutes.get("/reservation", requireAppSession(), actListReservations);
hospitalityRoutes.get("/reservation/:id", requireAppSession(), actGetReservation);
