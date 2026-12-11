import "server-only";
import { and, count, desc, eq, isNull, sql } from "drizzle-orm";
import { getDatabase } from "@/database";
import { isProduction } from "@/utils/environment";
import { platformServiceTable as table } from "@/database/platform-service";

export async function rawCountEnabledPlatformServicesManagement(environment: "local" | "production") {
  const [result] = await getDatabase().select({ total: count() }).from(table).where(and(
    eq(table.environment, environment), eq(table.enabled, true), isNull(table.deletedAt),
  ));
  return result?.total ?? 0;
}

export async function rawGetPlatformServiceByEndpoint(endpoint: string) {
  try {
    const [entry] = await getDatabase().select().from(table)
      .where(and(eq(table.environment, isProduction ? "production" : "local"), eq(table.endpoint, endpoint)))
      .orderBy(sql`${table.deletedAt} is not null`, desc(table.updatedAt)).limit(1);
    return entry;
  } catch (error) {
    const cause = error instanceof Error ? (error.cause ?? error) : error;
    // Existing service paths can continue to use their bootstrap configuration during rollout.
    if (cause && typeof cause === "object" && "code" in cause && cause.code === "42P01") return undefined;
    throw error;
  }
}

export function rawListEnabledPlatformServiceIdentifiers() {
  return getDatabase().select({ identifier: table.resourceIdentifier }).from(table)
    .where(and(eq(table.environment, isProduction ? "production" : "local"), isNull(table.deletedAt), eq(table.enabled, true)));
}
