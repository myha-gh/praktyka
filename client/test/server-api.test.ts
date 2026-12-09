import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import { appRouter } from "../../server/src/router"
import { createContext } from "../../server/src/trpc"
import { setup } from "../../server/test/setup"
import { createServerClient, isUnauthorizedServerError } from "../src/shared/lib/server-api"

const originalFetch = globalThis.fetch
const client = createServerClient("http://app.test/api/trpc/")
let cookie: string | undefined
let backend: Awaited<ReturnType<typeof setup>>

before(async () => {
  backend = await setup()
  backend.fake.account("google-access-token", "client@example.com")
  globalThis.fetch = async (input, init) => {
    assert.equal(init?.credentials, "include")
    const headers = new Headers(init?.headers)
    if (cookie) headers.set("cookie", cookie)
    const req = new Request(String(input), { ...init, headers })
    const response = await fetchRequestHandler({
      endpoint: "/api/trpc", req, router: appRouter,
      createContext: ({ resHeaders }) => {
        const token = req.headers.get("cookie")?.replace(/^practice_session=/, "")
        return createContext({ ...backend.deps, setSessionCookie(value) {
          resHeaders.set("set-cookie", `practice_session=${value ?? ""}`)
        } }, token)
      },
    })
    const nextCookie = response.headers.get("set-cookie")
    if (nextCookie !== null) cookie = nextCookie
    return response
  }
})
after(async () => { globalThis.fetch = originalFetch; await backend?.close() })

test("typed tRPC calls sign in, persist workspace data, restore a session and sign out", async () => {
  await assert.rejects(client.projects.list.query(), isUnauthorizedServerError)
  await client.auth.signIn.mutate({ accessToken: "google-access-token" })
  await assert.rejects(client.projects.list.query())
  await client.me.setGroup.mutate({ group: { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" } })
  const projectId = crypto.randomUUID(), taskId = crypto.randomUUID()
  await client.projects.save.mutate({ id: projectId, title: "Проект" })
  await client.tasks.create.mutate({
    id: taskId, projectId, title: "Завдання", status: "todo", note: "Текст",
  })
  const reloaded = createServerClient("http://app.test/api/trpc")
  const projects = await reloaded.projects.list.query()
  const tasks = await reloaded.tasks.list.query()
  const me = await reloaded.me.get.query()
  assert.equal(me.email, "client@example.com")
  assert.equal(projects[0].id, projectId)
  assert.equal(tasks[0].note, "Текст")
  await client.auth.signOut.mutate()
  await assert.rejects(reloaded.projects.list.query(), isUnauthorizedServerError)
})

test("tRPC preserves server error messages and error codes", async () => {
  await assert.rejects(client.auth.signIn.mutate({ accessToken: "invalid-token" }), error => {
    assert.ok(isUnauthorizedServerError(error))
    assert.ok(error instanceof Error)
    assert.equal(error.message, "Не вдалося підтвердити Google-акаунт.")
    return true
  })
})
