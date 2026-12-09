import { queryClient } from "../src/shared/lib/query-client"
import type { Task } from "../src/shared/types/types"

export const accountId = "11111111-1111-4111-8111-111111111111"
export const projectId = "22222222-2222-4222-8222-222222222222"
export const project = { id: projectId, title: "Проект" }
export const task = (id = "33333333-3333-4333-8333-333333333333"): Task => ({ id, projectId, title: "Завдання", note: "", date: "Без дати", status: "todo" })
export const ok = (data: unknown = { ok: true }) => Response.json({ result: { data } })
export function seedResources(tasks: Task[] = []) {
  queryClient.clear()
  queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 30_000, gcTime: Infinity }, mutations: { retry: false, networkMode: "always", gcTime: Infinity } })
  queryClient.setQueryData(["session"], { profile: { id: accountId, name: "Я", email: "student@example.com" }, group: { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" } })
  queryClient.setQueryData(["projects"], [project])
  queryClient.setQueryData(["tasks"], tasks)
  for (const resource of ["notes", "calendar", "teachers"]) queryClient.setQueryData([resource], [])
  queryClient.setQueryData(["preferences"], {})
  globalThis.fetch = async (input, init) => {
    if (init?.method === "POST") return ok({ id: JSON.parse(init.body as string).id, ok: true })
    const resource = String(input).split("/").at(-1)?.split(".")[0]
    return ok(queryClient.getQueryData([resource]) ?? [])
  }
}
export async function settleWrites() { while (queryClient.isMutating()) await new Promise(resolve => setTimeout(resolve, 1)) }
export async function waitForValue(condition: () => boolean) {
  for (let attempt = 0; attempt < 200; attempt++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 2)) }
  throw new Error("Operation did not finish")
}
