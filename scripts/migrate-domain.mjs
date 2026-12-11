import "../configs/environment.ts"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import { parseDatabasePoolOptions } from "@gorth-com/structure/modules/database"
import { databaseUrl } from "../utils/environment.ts"

if (!databaseUrl) throw new Error("missing_database_url")

const client = postgres(
  parseDatabasePoolOptions({ connectionString: databaseUrl }).connectionString,
  { max: 1, prepare: false, connect_timeout: 10 },
)

try {
  await client`SELECT pg_advisory_lock(hashtext('gorth-hospitality-migration'))`
  await migrate(drizzle({ client }), {
    migrationsFolder: fileURLToPath(new URL("../database/drizzle/", import.meta.url)),
  })
  const exclusion = await readFile(
    new URL("../database/room-allocation-exclusion.sql", import.meta.url),
    "utf8",
  )
  await client.begin(async (tx) => {
    await tx.unsafe(exclusion).simple()
  })
} finally {
  await client.end()
}
