import type { SessionContext } from "@/middlewares/session";
import { rawListOrganizationProperties } from "@/models/property";
import { rawGetUserReservation, rawListUserReservations } from "@/models/reservation";
import { reservationId, reservationListQuery } from "@/schemas/reservation";
import { listOrganizationAdminIds } from "@/services/organization";
import { rawReadAppCredentials } from "@/models/session";

export async function actListReservations(context: SessionContext) {
  const { limit, offset } = reservationListQuery.parse(context.req.query());
  const rows = await rawListUserReservations(context.get("identity").id, limit + 1, offset);
  return context.json({ data: rows.slice(0, limit), nextOffset: rows.length > limit ? offset + limit : null });
}

export async function actGetReservation(context: SessionContext) {
  const id = reservationId.parse(context.req.param("id"));
  const result = await rawGetUserReservation(context.get("identity").id, id);
  return result ? context.json({ data: result }) : context.notFound();
}

export function actGetCurrentUser(context: SessionContext) {
  const { user, role } = context.get("identity");
  return context.json({ data: { ...user, role } });
}

export async function actListProperties(context: SessionContext) {
  const identity = context.get("identity");
  let ids;
  try {
    const session = await rawReadAppCredentials(context.req.raw.headers);
    const token = session?.credentials.accessToken;
    if (!token) return context.json({ error: "provider_session_required" }, 401);
    ids = await listOrganizationAdminIds(token, identity.subject);
  } catch {
    return context.json({ error: "organization_unavailable" }, 503);
  }
  return context.json({ data: await rawListOrganizationProperties(ids) });
}
