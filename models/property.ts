import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDatabase } from "@/database";
import { propertyTable } from "@/database/hospitality";

export async function rawListOrganizationProperties(organizationIds: string[]) {
  if (!organizationIds.length) return [];
  return getDatabase().select({
    id: propertyTable.id, code: propertyTable.code, name: propertyTable.name,
    timezone: propertyTable.timezone, currency: propertyTable.currency,
  }).from(propertyTable).where(and(
    inArray(propertyTable.ssoOrganizationId, organizationIds), eq(propertyTable.status, "active"),
  )).orderBy(asc(propertyTable.name), asc(propertyTable.id)).limit(100);
}
