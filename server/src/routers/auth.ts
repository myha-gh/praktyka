import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { newToken } from "../lib/tokens.ts"
import { authedProcedure, publicProcedure, router } from "../trpc.ts"

const sessionDays = 30

export const authRouter = router({
  signIn: publicProcedure
    .input(z.object({ accessToken: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const account = await ctx.google.verifyAccessToken(input.accessToken)
      if (!account || !account.emailVerified) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Не вдалося підтвердити Google-акаунт." })
      }
      const now = new Date()
      const user = await ctx.repositories.accounts.upsertUser({
        id: crypto.randomUUID(), googleSubject: account.subject,
        email: account.email, displayName: account.name,
      })
      const { token, hash } = newToken()
      const expiresAt = new Date(now.getTime() + sessionDays * 86_400_000)
      await ctx.repositories.accounts.createSession({ tokenHash: hash, userId: user.id, expiresAt })
      ctx.setSessionCookie?.(token)
      return { expiresAt: expiresAt.toISOString(), userId: user.id }
    }),

  signOut: authedProcedure.mutation(async ({ ctx }) => {
    await ctx.repositories.accounts.deleteSession(ctx.sessionHash)
    ctx.setSessionCookie?.(null)
    return { ok: true }
  }),
})
