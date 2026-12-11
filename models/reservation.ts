import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDatabase } from "@/database";
import { reservationTable, guestTable, propertyTable } from "@/database/hospitality";

const summary = {
  id: reservationTable.id,
  confirmationCode: reservationTable.confirmationCode,
  status: reservationTable.status,
  propertyName: propertyTable.name,
  createdAt: reservationTable.createdAt,
};

function reservationsForUser(userId: string) {
  return getDatabase().select(summary).from(reservationTable)
    .innerJoin(guestTable, and(eq(guestTable.id, reservationTable.primaryGuestId),
      eq(guestTable.ssoOrganizationId, reservationTable.ssoOrganizationId), eq(guestTable.userId, userId)))
    .innerJoin(propertyTable, eq(propertyTable.id, reservationTable.propertyId));
}

export function rawListUserReservations(userId: string, limit: number, offset: number) {
  return reservationsForUser(userId).orderBy(desc(reservationTable.createdAt), desc(reservationTable.id))
    .limit(limit).offset(offset);
}

export async function rawGetUserReservation(userId: string, id: string) {
  const [reservation] = await reservationsForUser(userId).where(eq(reservationTable.id, id)).limit(1);
  return reservation;
}
