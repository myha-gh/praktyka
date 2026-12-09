import { initTRPC, TRPCError } from "@trpc/server"
import { and, eq, gt } from "drizzle-orm"
import type { Db } from "./db/client.ts"
import { sessions, users } from "./db/schema.ts"
import type { Google } from "./lib/google.ts"
import { hashToken } from "./lib/tokens.ts"

export type Deps = { db: Db; google: Google; setSessionCookie?: (token: string | null) => void }

export type Context = Deps & {
  user: typeof users.$inferSelect | null
  sessionHash: Buffer | null
}

export async function createContext(deps: Deps, token: string | null | undefined): Promise<Context> {
  if (!token) return { ...deps, user: null, sessionHash: null }
  const sessionHash = hashToken(token)
  const [row] = await deps.db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, sessionHash), gt(sessions.expiresAt, new Date())))
  return { ...deps, user: row?.user ?? null, sessionHash: row ? sessionHash : null }
}

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure
export const createCallerFactory = t.createCallerFactory

export const authedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user || !ctx.sessionHash) throw new TRPCError({ code: "UNAUTHORIZED", message: "Увійдіть через Google." })
  return next({ ctx: { ...ctx, user: ctx.user, sessionHash: ctx.sessionHash } })
})

export const groupProcedure = authedProcedure.use(({ ctx, next }) => {
  if (ctx.user.groupId === null) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Спершу виберіть групу." })
  return next({ ctx })
})
