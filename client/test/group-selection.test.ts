import "./dom"
import assert from "node:assert/strict"
import { afterEach, beforeEach, test } from "node:test"
import { createElement, type ReactNode } from "react"
import { act, cleanup, renderHook } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { useGroupMutation } from "../src/shared/hooks/use-group-mutation"
import { queryClient } from "../src/shared/lib/query-client"
import { sessionQuery } from "../src/shared/lib/data-queries"
import { ok, seedResources, waitForValue } from "./resource-fixture"

const wrapper = ({ children }: { children: ReactNode }) => createElement(QueryClientProvider, { client: queryClient }, children)
const group = { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" }
beforeEach(() => {
  seedResources()
  queryClient.setQueryData(sessionQuery.queryKey, { profile: { id: "user", name: "User", email: "user@example.com" }, group: null })
})
afterEach(() => { cleanup(); queryClient.clear() })

test("onboarding remains incomplete until group selection is confirmed", async () => {
  let complete!: (response: Response) => void
  globalThis.fetch = async () => new Promise(resolve => { complete = resolve })
  const hook = renderHook(() => useGroupMutation(), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = hook.result.current.mutateAsync(group) })
  await act(async () => { await waitForValue(() => !!complete) })
  assert.equal(queryClient.getQueryData(sessionQuery.queryKey)?.group, null)
  await act(async () => { complete(ok()); await saving })
  assert.deepEqual(queryClient.getQueryData(sessionQuery.queryKey)?.group, group)
  assert.equal("groupChosen" in queryClient.getQueryData(sessionQuery.queryKey)!, false)
})

test("failed group selection keeps the user in onboarding", async () => {
  globalThis.fetch = async () => Response.json({ error: { code: -32603, message: "Save failed", data: { code: "INTERNAL_SERVER_ERROR" } } }, { status: 500 })
  const hook = renderHook(() => useGroupMutation(), { wrapper })
  await act(async () => { await assert.rejects(hook.result.current.mutateAsync(group), /Save failed/) })
  assert.equal(queryClient.getQueryData(sessionQuery.queryKey)?.group, null)
})

test("an old group save cannot complete onboarding for another account", async () => {
  let complete!: (response: Response) => void
  globalThis.fetch = async () => new Promise(resolve => { complete = resolve })
  const hook = renderHook(() => useGroupMutation(), { wrapper })
  let saving!: Promise<unknown>
  act(() => { saving = hook.result.current.mutateAsync(group) })
  await act(async () => { await waitForValue(() => !!complete) })
  queryClient.setQueryData(sessionQuery.queryKey, { profile: { id: "other", name: "Other", email: "other@example.com" }, group: null })
  await act(async () => { complete(ok()); await saving })
  assert.equal(queryClient.getQueryData(sessionQuery.queryKey)?.profile.id, "other")
  assert.equal(queryClient.getQueryData(sessionQuery.queryKey)?.group, null)
})
