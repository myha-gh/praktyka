import { expect, it } from "vitest"
import { setup } from "./setup.ts"

it("blocks all application resources until the signed-in user saves a group", async () => {
  const env = await setup()
  try {
    const { api } = await env.student("onboarding@example.com", { onboarded: false })
    expect((await api.me.get()).group).toBeNull()
    for (const read of [() => api.projects.list(), () => api.tasks.list(), () => api.notes.list(), () => api.calendar.list(), () => api.teachers.list(), () => api.preferences.get()]) {
      await expect(read()).rejects.toMatchObject({ code: "PRECONDITION_FAILED" })
    }
    await expect(api.me.setGroup({ group: null! })).rejects.toMatchObject({ code: "BAD_REQUEST" })
    const group = { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" }
    await api.me.setGroup({ group })
    expect((await api.me.get()).group).toEqual(group)
    await expect(api.projects.list()).resolves.toEqual([])
    await api.me.setGroup({ group: { ...group, id: 1204, name: "ІПЗ-22" } })
    expect((await api.me.get()).group?.name).toBe("ІПЗ-22")
    await expect(api.me.setGroup({ group: null! })).rejects.toMatchObject({ code: "BAD_REQUEST" })
    expect((await api.me.get()).group?.name).toBe("ІПЗ-22")
  } finally { await env.close() }
})

it("allows signing out before group selection", async () => {
  const env = await setup()
  try {
    const { api } = await env.student("onboarding-signout@example.com", { onboarded: false })
    await expect(api.auth.signOut()).resolves.toEqual({ ok: true })
    await expect(api.me.get()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
  } finally { await env.close() }
})
