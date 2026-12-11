import "server-only";
import { and, count, eq, isNull } from "drizzle-orm";
import { getDatabase } from "@/database";
import { externalOriginTable } from "@/database/external-origin";

export async function rawCountEnabledExternalOriginsManagement() {
  const table = externalOriginTable;
  const [result] = await getDatabase().select({ total: count() }).from(table).where(and(
    eq(table.enabled, true), isNull(table.deletedAt),
  ));
  return result?.total ?? 0;
}
