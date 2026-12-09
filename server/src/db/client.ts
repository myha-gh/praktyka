import type { ExtractTablesWithRelations } from "drizzle-orm"
import { drizzle } from "drizzle-orm/postgres-js"
import type { PgDatabase, PgQueryResultHKT, PgTransaction } from "drizzle-orm/pg-core"
import postgres from "postgres"
import * as schema from "./schema.ts"

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>
export type Tx = PgTransaction<PgQueryResultHKT, typeof schema, ExtractTablesWithRelations<typeof schema>>

export function connect(url: string): Db {
  return drizzle(postgres(url), { schema })
}
