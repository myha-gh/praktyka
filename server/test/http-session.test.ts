import { afterAll, beforeAll, expect, it } from "vitest"
import { createApiServer } from "../src/http.ts"
import { setup } from "./setup.ts"
import type { AddressInfo } from "node:net"

let server: ReturnType<typeof createApiServer>
let base: string
beforeAll(async () => {
  const env = await setup()
  env.fake.account("browser-google", "browser@example.com")
  server = createApiServer(env.deps, { origins: ["http://client.example.com"], secureCookies: true })
  await new Promise<void>((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve) })
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/trpc`
})
afterAll(async () => { if (server?.listening) await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())) })

it("signs in with an HTTP-only cookie, restores the session, and revokes on sign-out", async () => {
  const signIn = await fetch(`${base}/auth.signIn`, {
    method: "POST", headers: { "content-type": "application/json", origin: "http://client.example.com" }, body: JSON.stringify({ accessToken: "browser-google" }),
  })
  expect(signIn.status).toBe(200)
  expect(await signIn.json()).not.toHaveProperty("result.data.sessionToken")
  const cookie = signIn.headers.get("set-cookie")!
  expect(cookie).toContain("HttpOnly")
  expect(cookie).toContain("SameSite=Lax")
  expect(cookie).toContain("Secure")
  expect(signIn.headers.get("access-control-allow-credentials")).toBe("true")
  const headers = { cookie: cookie.split(";")[0]!, "content-type": "application/json" }
  const headerOnly = await fetch(`${base}/projects.list`, {
    headers: { authorization: `Bearer ${headers.cookie.split("=")[1]}` },
  })
  expect(headerOnly.status).toBe(401)
  const blocked = await fetch(`${base}/projects.list`, { headers })
  expect(blocked.status).toBe(412)
  const chosen = await fetch(`${base}/me.setGroup`, { method: "POST", headers, body: JSON.stringify({ group: { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" } }) })
  expect(chosen.status).toBe(200)
  const projectId = crypto.randomUUID()
  const saved = await fetch(`${base}/projects.save`, { method: "POST", headers, body: JSON.stringify({ id: projectId, title: "Browser project" }) })
  expect(saved.status).toBe(200)
  const workspace = await fetch(`${base}/projects.list`, { headers })
  expect(workspace.status).toBe(200)
  expect(await workspace.json()).toMatchObject({ result: { data: [{ id: projectId, title: "Browser project" }] } })
  const signOut = await fetch(`${base}/auth.signOut`, { method: "POST", headers })
  expect(signOut.status).toBe(200)
  expect(signOut.headers.get("set-cookie")).toContain("Max-Age=0")
  const expired = await fetch(`${base}/projects.list`, { headers })
  expect(expired.status).toBe(401)
})
