import { initTRPC, TRPCError } from "@trpc/server"
import type { Db } from "./db/client.ts"
import type { Google } from "./lib/google.ts"
import { hashToken } from "./lib/tokens.ts"
import type { Repositories, User } from "./repositories/contracts.ts"
import { createRepositories } from "./repositories/drizzle-repositories.ts"
import { RepositoryError } from "./repositories/repository-error.ts"

export type Deps = {
  db: Db
  google: Google
  setSessionCookie?: (token: string | null) => void
  repositories?: Repositories
}

export type Context = Omit<Deps, "db" | "repositories"> & {
  repositories: Repositories
  user: User | null
  sessionHash: Buffer | null
}

export async function createContext(deps: Deps, token: string | null | undefined): Promise<Context> {
  const { db, repositories = createRepositories(db), ...context } = deps
  if (!token) return { ...context, repositories, user: null, sessionHash: null }
  const sessionHash = hashToken(token)
  const user = await repositories.accounts.findSessionUser(sessionHash, new Date())
  return { ...context, repositories, user, sessionHash: user ? sessionHash : null }
}

const t = initTRPC.context<Context>().create()

export const router = t.router
export const createCallerFactory = t.createCallerFactory

export const publicProcedure = t.procedure.use(async ({ next }) => {
  const result = await next()
  if (!result.ok && result.error.cause instanceof RepositoryError) {
    const error = result.error.cause
    throw new TRPCError({ code: error.code, message: error.message, cause: error })
  }
  return result
})

export const authedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.user || !ctx.sessionHash) throw new TRPCError({ code: "UNAUTHORIZED", message: "Увійдіть через Google." })
  return next({ ctx: {
    ...ctx, user: ctx.user, sessionHash: ctx.sessionHash,
    workspace: ctx.repositories.forOwner(ctx.user.id),
  } })
})

export const groupProcedure = authedProcedure.use(({ ctx, next }) => {
  if (ctx.user.groupId === null) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Спершу виберіть групу." })
  return next({ ctx })
})
