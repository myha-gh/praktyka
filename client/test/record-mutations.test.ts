import { sessionQuery } from "../src/shared/lib/data-queries"
import "./dom"
import assert from "node:assert/strict"
import { afterEach, beforeEach, test } from "node:test"
import { createElement, type ReactNode } from "react"
import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { useTaskActions, useTasks } from "../src/features/project/hooks/use-tasks"
import { clearSession, queryClient } from "../src/shared/lib/query-client"
import { ok, projectId, seedResources, settleWrites, task, waitForValue } from "./resource-fixture"
import type { Task } from "../src/shared/types/types"

const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children)
beforeEach(() => seedResources([task("a"), task("b")]))
afterEach(async () => { cleanup(); await settleWrites(); queryClient.clear() })
const rows = () => queryClient.getQueryData<Task[]>(["tasks"])!

test("different records save in parallel; failure rolls back only its own record", async () => {
  const requests = new Map<string, (response: Response) => void>()
  globalThis.fetch = async (_url, init) => new Promise(resolve => requests.set(JSON.parse(init!.body as string).id, resolve))
  const hook = renderHook(() => useTaskActions(), { wrapper })
  let first!: Promise<unknown>, second!: Promise<unknown>
  act(() => {
    first = hook.result.current.update({ id: "a", projectId, changes: { title: "A changed" } }).catch(error => error)
    second = hook.result.current.update({ id: "b", projectId, changes: { title: "B changed" } })
  })
  await act(async () => { await waitForValue(() => requests.size === 2); await new Promise(resolve => setTimeout(resolve, 0)) })
  assert.equal(rows().find(t => t.id === "a")?.title, "A changed")
  assert.equal(rows().find(t => t.id === "b")?.title, "B changed")
  await act(async () => { requests.get("a")!(Response.json({ error: { code: -32603, message: "Rejected", data: { code: "INTERNAL_SERVER_ERROR" } } }, { status: 500 })); await first; await new Promise(resolve => setTimeout(resolve, 0)) })
  assert.equal(rows().find(t => t.id === "a")?.title, "Завдання")
  assert.equal(rows().find(t => t.id === "b")?.title, "B changed")
  await act(async () => { requests.get("b")!(ok({ id: "b" })); await second; await new Promise(resolve => setTimeout(resolve, 0)) })
})

test("all controls for a record become pending and another save is rejected before HTTP", async () => {
  let complete!: (response: Response) => void, calls = 0
  globalThis.fetch = async () => { calls++; return new Promise(resolve => { complete = resolve }) }
  const one = renderHook(() => useTaskActions("a"), { wrapper })
  const two = renderHook(() => useTaskActions("a"), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = one.result.current.update({ id: "a", projectId, changes: { status: "done" } }) })
  await waitFor(() => assert.equal(two.result.current.pending, true))
  await act(async () => { await assert.rejects(two.result.current.update({ id: "a", projectId, changes: { title: "Too soon" } }), /уже зберігається/) })
  assert.equal(calls, 1)
  assert.equal(rows().find(t => t.id === "a")?.status, "done")
  await act(async () => { complete(ok({ id: "a" })); await saving; await new Promise(resolve => setTimeout(resolve, 0)) })
})

test("resource refetches wait for optimistic writes and then read canonical server values", async () => {
  let complete!: (response: Response) => void, reads = 0
  globalThis.fetch = async (_url, init) => {
    if (init?.method === "POST") return new Promise(resolve => { complete = resolve })
    reads++
    return ok([{ ...task("a"), title: "Server value" }, task("b")])
  }
  const hook = renderHook(() => ({ query: useTasks(), actions: useTaskActions("a") }), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = hook.result.current.actions.update({ id: "a", projectId, changes: { title: "Optimistic" } }) })
  await act(async () => { await waitForValue(() => !!complete); await new Promise(resolve => setTimeout(resolve, 0)) })
  await act(async () => { await queryClient.invalidateQueries({ queryKey: ["tasks"] }) })
  assert.equal(reads, 0)
  assert.equal(rows()[0].title, "Optimistic")
  await act(async () => { complete(ok({ id: "a" })); await saving; await new Promise(resolve => setTimeout(resolve, 0)) })
  await waitFor(() => assert.equal(hook.result.current.query.data?.[0].title, "Server value"))
})

test("an expired session clears protected data instead of rolling it back into cache", async () => {
  globalThis.fetch = async () => Response.json({ error: { code: -32001, message: "Sign in", data: { code: "UNAUTHORIZED" } } }, { status: 401 })
  const hook = renderHook(() => useTaskActions("a"), { wrapper })
  await act(async () => { await assert.rejects(hook.result.current.update({ id: "a", projectId, changes: { status: "done" } })); await new Promise(resolve => setTimeout(resolve, 0)) })
  assert.equal(queryClient.getQueryData(["session"]), null)
  assert.equal(queryClient.getQueryData(["tasks"]), undefined)
})

test("an old in-flight response cannot restore data after the session is cleared", async () => {
  let complete!: (response: Response) => void
  globalThis.fetch = async () => new Promise(resolve => { complete = resolve })
  const hook = renderHook(() => useTaskActions("a"), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = hook.result.current.update({ id: "a", projectId, changes: { status: "done" } }) })
  await act(async () => { await waitForValue(() => !!complete); await new Promise(resolve => setTimeout(resolve, 0)) })
  await act(async () => { clearSession(); complete(ok({ id: "a" })); await saving; await new Promise(resolve => setTimeout(resolve, 0)) })
  assert.equal(queryClient.getQueryData(["tasks"]), undefined)
})

test("an expired session query clears the prior account's resource caches", async () => {
  globalThis.fetch = async () => Response.json({ error: { code: -32001, message: "Sign in", data: { code: "UNAUTHORIZED" } } }, { status: 401 })
  const session = await queryClient.fetchQuery({ ...sessionQuery, staleTime: 0 })
  assert.equal(session, null)
  assert.equal(queryClient.getQueryData(["tasks"]), undefined)
  assert.equal(queryClient.getQueryData(["projects"]), undefined)
})
