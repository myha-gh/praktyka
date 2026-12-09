import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { fetchCourses, fetchCourseItems, isUnauthorized } from "../src/features/project/lib/classroom-api"
import { classroomTask } from "../src/features/project/lib/classroom-task"

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

test("browser Classroom reads paginate and fetch only course and assignment picker data", async () => {
  const requests: URL[] = []
  globalThis.fetch = async (input, options) => {
    const url = new URL(String(input))
    requests.push(url)
    assert.equal(url.origin, "https://classroom.googleapis.com")
    assert.deepEqual(options?.headers, { Authorization: "Bearer browser-token" })
    assert.ok(!url.pathname.includes("studentSubmissions"))
    assert.ok(!url.searchParams.get("fields")?.includes("due"))
    if (url.pathname === "/v1/courses") return Response.json(url.searchParams.has("pageToken")
      ? { courses: [{ id: "second", name: "Second course" }] }
      : { courses: [{ id: "course", name: "Course" }], nextPageToken: "courses-next" })
    assert.equal(url.searchParams.get("courseWorkStates"), "PUBLISHED")
    return Response.json(url.searchParams.has("pageToken")
      ? { courseWork: [{ id: "work2", title: "Second assignment", alternateLink: "https://classroom.google.com/work2", workType: "ASSIGNMENT" }] }
      : { courseWork: [
          { id: "work", title: "Assignment", alternateLink: "https://classroom.google.com/work", workType: "ASSIGNMENT", dueDate: { year: 2026 } },
          { id: "question", title: "Question", alternateLink: "https://classroom.google.com/question", workType: "SHORT_ANSWER_QUESTION" },
        ], nextPageToken: "work-next" })
  }
  assert.deepEqual(await fetchCourses("browser-token"), [{ id: "course", name: "Course" }, { id: "second", name: "Second course" }])
  assert.deepEqual(await fetchCourseItems("browser-token", { id: "course", name: "Course" }), [
    { id: "course:work", title: "Assignment", url: "https://classroom.google.com/work" },
    { id: "course:work2", title: "Second assignment", url: "https://classroom.google.com/work2" },
  ])
  assert.equal(requests.length, 4)
  assert.equal(requests[1].searchParams.get("pageToken"), "courses-next")
  assert.equal(requests[3].searchParams.get("pageToken"), "work-next")
})

test("each import creates an ordinary independent task with the complete title and link in notes", () => {
  const item = { id: "source", title: "Long title ".repeat(30), url: "https://classroom.google.com/work" }
  const first = classroomTask(item), second = classroomTask(item)
  assert.notEqual(first.id, second.id)
  assert.deepEqual({ ...first, id: "local" }, { id: "local", title: item.title, note: item.url, status: "todo" })
})

test("expired Google tokens produce a reconnectable error", async () => {
  globalThis.fetch = async () => new Response(null, { status: 401 })
  await assert.rejects(fetchCourses("expired"), isUnauthorized)
})

test("failed later pages and malformed assignment links cannot become partial imports", async () => {
  let calls = 0
  globalThis.fetch = async () => ++calls === 1
    ? Response.json({ courses: [{ id: "course", name: "Course" }], nextPageToken: "next" })
    : new Response(null, { status: 503 })
  await assert.rejects(fetchCourses("token"))
  globalThis.fetch = async () => Response.json({ courseWork: [{ id: "work", title: "Bad link", alternateLink: "javascript:alert(1)", workType: "ASSIGNMENT" }] })
  await assert.rejects(fetchCourseItems("token", { id: "course", name: "Course" }), /некоректні дані/)
})
