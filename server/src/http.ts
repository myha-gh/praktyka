import { createHTTPServer } from "@trpc/server/adapters/standalone"
import { appRouter } from "./router.ts"
import { createContext, type Deps } from "./trpc.ts"

export function createApiServer(deps: Deps, options: { origins: string[]; secureCookies: boolean }) {
  return createHTTPServer({
    basePath: "/trpc/",
    router: appRouter,
    createContext: ({ req, res }) => {
      const cookie = req.headers.cookie?.split(";").map(part => part.trim()).find(part => part.startsWith("practice_session="))?.slice("practice_session=".length)
      return createContext({ ...deps, setSessionCookie(token) {
        res.setHeader("Set-Cookie", `practice_session=${token ?? ""}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${token ? 30 * 86400 : 0}${options.secureCookies ? "; Secure" : ""}`)
      } }, cookie)
    },
    middleware(req, res, next) {
      const origin = req.headers.origin
      if (origin && options.origins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin)
        res.setHeader("Vary", "Origin")
        res.setHeader("Access-Control-Allow-Credentials", "true")
        res.setHeader("Access-Control-Allow-Headers", "content-type, trpc-accept")
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
      }
      if (req.method === "OPTIONS") {
        res.writeHead(204).end()
        return
      }
      if (req.url === "/health") {
        res.writeHead(200, { "content-type": "text/plain" }).end("ok")
        return
      }
      next()
    },
  })

}
