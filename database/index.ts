import "server-only"
import { parseDatabasePoolOptions } from "@gorth-com/structure/modules/database"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import { databaseUrl, pgPoolMax } from "@/utils/environment"
import * as schema from "./schema"

function createDatabase() {
  if (!databaseUrl) throw new Error("missing_database_url")
  const max = Number.parseInt(pgPoolMax, 10)
  const client = postgres(
    parseDatabasePoolOptions({ connectionString: databaseUrl }).connectionString,
    {
      max: Number.isFinite(max) && max > 0 ? max : 5,
      prepare: false,
      connect_timeout: 10,
    },
  )
  return drizzle({ client })
}

export type Database = ReturnType<typeof createDatabase>
const state = globalThis as typeof globalThis & { hospitalityDatabase?: Database }

export function getDatabase() {
  return (state.hospitalityDatabase ??= createDatabase())
}

export { schema }
