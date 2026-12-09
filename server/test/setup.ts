import { fileURLToPath } from "node:url"
import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import type { Db } from "../src/db/client.ts"
import * as schema from "../src/db/schema.ts"
import type { Google, GoogleAccount } from "../src/lib/google.ts"
import { createCaller } from "../src/router.ts"
import { createContext } from "../src/trpc.ts"

export function fakeGoogle() {
  const accounts = new Map<string, GoogleAccount>()
  const google: Google = {
    async verifyAccessToken(token) {
      return accounts.get(token) ?? null
    },
  }
  return {
    google,
    account(token: string, email: string, name = email) {
      accounts.set(token, { subject: `sub-${email}`, email, emailVerified: true, name, picture: null, scopes: [] })
    },
  }
}

export async function setup() {
  const pg = new PGlite()
  const db = drizzle(pg, { schema }) as unknown as Db
  await migrate(drizzle(pg), { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) })
  const fake = fakeGoogle()
  const deps = { db, google: fake.google }

  async function student(email: string, { onboarded = true } = {}) {
    const token = `google-${email}`
    fake.account(token, email)
    let sessionToken: string | null = null
    const { userId } = await createCaller(await createContext({
      ...deps,
      setSessionCookie(value) { sessionToken = value },
    }, null)).auth.signIn({ accessToken: token })
    const api = createCaller(() => createContext(deps, sessionToken))
    if (onboarded) await api.me.setGroup({ group: { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" } })
    return { api, userId, googleToken: token }
  }

  return { db, fake, deps, student, close: () => pg.close(), anonymous: async () => createCaller(await createContext(deps, null)) }
}

export const at = (minutes = 0) => new Date(Date.UTC(2026, 10, 18, 9, minutes)).toISOString()
export const id = () => crypto.randomUUID()
