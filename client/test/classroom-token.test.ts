import "./dom"
import assert from "node:assert/strict"
import { after, afterEach, test } from "node:test"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const server = await createServer({
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) } },
  define: { "import.meta.env.VITE_GOOGLE_CLASSROOM_CLIENT_ID": JSON.stringify("test-client") },
})
const { classroomToken, forgetClassroomToken, hasClassroomToken, ReconnectNeeded } =
  await server.ssrLoadModule("/src/features/project/lib/classroom-token.ts") as typeof import("../src/features/project/lib/classroom-token")
const scopes = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.me.readonly",
]
type OAuth = NonNullable<NonNullable<NonNullable<Window["google"]>["accounts"]>["oauth2"]>
type TokenResponse = Parameters<OAuth["hasGrantedAllScopes"]>[0]

after(async () => { await server.close() })
afterEach(() => { forgetClassroomToken(); delete window.google })

function installGoogle(grant: (prompt: string | undefined) => Partial<TokenResponse>) {
  const prompts: (string | undefined)[] = []
  const configs: Parameters<OAuth["initTokenClient"]>[0][] = []
  window.google = { accounts: { oauth2: {
    initTokenClient(config) {
      configs.push(config)
      return { requestAccessToken(override) {
        const prompt = override?.prompt ?? config.prompt
        prompts.push(prompt)
        config.callback({ access_token: "test-token", expires_in: 3600, ...grant(prompt) })
      } }
    },
    hasGrantedAllScopes(response, ...requested) {
      return requested.every(scope => response.scope?.split(" ").includes(scope))
    },
  } } }
  return { prompts, configs }
}

test("reconnecting after a partial grant asks for consent and recovers Classroom access", async () => {
  installGoogle(() => ({ scope: scopes[0] }))
  await assert.rejects(classroomToken({ interactive: true }), /Google не надав усі потрібні дозволи/)
  assert.equal(hasClassroomToken(), false)

  const google = installGoogle(prompt => ({ scope: prompt === "consent" ? scopes.join(" ") : scopes[0] }))
  assert.equal(await classroomToken({ interactive: true, email: "student@example.com" }), "test-token")
  assert.deepEqual(google.prompts, ["consent"])
  assert.equal(google.configs[0].scope, scopes.join(" "))
  assert.equal(google.configs[0].login_hint, "student@example.com")
  assert.equal(hasClassroomToken(), true)
  assert.equal(await classroomToken(), "test-token")
  assert.equal(google.prompts.length, 1)
})

test("partial or absent permissions never cache a Classroom token", async () => {
  for (const scope of [
    undefined,
    scopes[0],
    scopes[1],
    "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly",
    `${scopes[0]} https://www.googleapis.com/auth/classroom.student-submissions.students.readonly`,
  ]) {
    installGoogle(() => ({ scope }))
    await assert.rejects(classroomToken({ interactive: true }), /Google не надав усі потрібні дозволи/)
    assert.equal(hasClassroomToken(), false)
    await assert.rejects(classroomToken(), ReconnectNeeded)
  }
})

test("Google's student-submissions alias satisfies the requested coursework read permission", async () => {
  const google = installGoogle(() => ({
    scope: `${scopes[0]} https://www.googleapis.com/auth/classroom.student-submissions.me.readonly`,
  }))
  assert.equal(await classroomToken({ interactive: true }), "test-token")
  assert.equal(google.configs[0].scope, scopes.join(" "))
  assert.equal(hasClassroomToken(), true)
})
