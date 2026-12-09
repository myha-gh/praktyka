import { describe, expect, test } from "vitest"
import { id, setup } from "./setup.ts"

describe("auth", () => {
  test("requires a session and signs out", async () => {
    const app = await setup()
    await expect((await app.anonymous()).projects.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
    await expect((await app.anonymous()).auth.signIn({ accessToken: "forged" })).rejects.toMatchObject({ code: "UNAUTHORIZED" })

    const olena = await app.student("olena@pnu.edu.ua", { onboarded: false })
    expect(await olena.api.me.get()).toMatchObject({ email: "olena@pnu.edu.ua", group: null })
    await olena.api.auth.signOut()
    await expect(olena.api.projects.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" })
  })

  test("stores the chosen group", async () => {
    const app = await setup()
    const { api } = await app.student("olena@pnu.edu.ua", { onboarded: false })
    const group = { faculty: 3, id: 1203, course: 2, name: "ІПЗ-21" }
    await api.me.setGroup({ group })
    expect((await api.me.get()).group).toEqual(group)
    await expect(api.me.setGroup({ group: null! })).rejects.toMatchObject({ code: "BAD_REQUEST" })
    expect((await api.me.get()).group).toEqual(group)
  })
})

describe("personal data", () => {
  test("teacher directory belongs to its owner", async () => {
    const app = await setup()
    const olena = await app.student("olena@pnu.edu.ua")
    const marko = await app.student("marko@pnu.edu.ua")
    const teacherId = id()
    await olena.api.teachers.save({ id: teacherId, fullName: "Іван Петрович", email: "ivan@pnu.edu.ua" })
    expect(await olena.api.teachers.list()).toMatchObject([{ id: teacherId, notes: "" }])
    const notes = "Telegram: https://t.me/ivan\nКонсультації у вівторок"
    await olena.api.teachers.save({ id: teacherId, fullName: "Іван Петрович", email: "ivan@pnu.edu.ua", notes })
    const restored = await app.student("olena@pnu.edu.ua")
    expect(await restored.api.teachers.list()).toMatchObject([{ id: teacherId, notes, email: "ivan@pnu.edu.ua" }])
    expect(await marko.api.teachers.list()).toEqual([])
    await expect(marko.api.teachers.save({ id: teacherId, fullName: "Чужий" })).rejects.toMatchObject({ code: "CONFLICT" })
    expect(await marko.api.teachers.delete({ id: teacherId })).toEqual({ deleted: false })
    await olena.api.teachers.delete({ id: teacherId })
    expect(await olena.api.teachers.list()).toEqual([])
  })

})
