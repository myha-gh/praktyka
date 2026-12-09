import { createTRPCClient, httpLink, TRPCClientError } from "@trpc/client"
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server"
import type { AppRouter } from "../../../../server/src/router"

export type RouterInputs = inferRouterInputs<AppRouter>
export type RouterOutputs = inferRouterOutputs<AppRouter>

export function createServerClient(url = import.meta.env?.VITE_API_URL || "/api/trpc") {
  return createTRPCClient<AppRouter>({
    links: [httpLink({
      url: url.replace(/\/$/, ""),
      fetch(url, options) {
        const timeout = AbortSignal.timeout(20_000)
        return globalThis.fetch(url, {
          ...options,
          credentials: "include",
          signal: options?.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
        })
      },
    })],
  })
}

export const api = createServerClient()

export function isUnauthorizedServerError(error: unknown) {
  return error instanceof TRPCClientError && error.data?.code === "UNAUTHORIZED"
}
