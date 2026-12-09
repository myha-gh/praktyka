import { connect } from "./db/client.ts"
import { env } from "./env.ts"
import { createGoogle } from "./lib/google.ts"
import { createApiServer } from "./http.ts"

const server = createApiServer({ db: connect(env.DATABASE_URL), google: createGoogle() }, {
  origins: env.CORS_ORIGINS, secureCookies: process.env.NODE_ENV === "production",
})
server.listen(env.PORT)
console.log(`API listening on http://localhost:${env.PORT}/trpc`)
