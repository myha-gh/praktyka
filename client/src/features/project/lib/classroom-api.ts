import { z } from "zod"
import type { Course, ClassroomItem } from "./classroom-types"

export const classroomScopes = ["classroom.courses.readonly", "classroom.coursework.me.readonly"]
  .map(scope => `https://www.googleapis.com/auth/${scope}`)

const courseSchema = z.object({ id: z.string(), name: z.string(), section: z.string().optional() })
const assignmentSchema = z.object({
  id: z.string(), title: z.string().trim().min(1), workType: z.string(),
  alternateLink: z.url().refine(value => {
    const url = new URL(value)
    return url.protocol === "https:" && url.hostname === "classroom.google.com"
  }),
})
const pageSchema = z.object({ nextPageToken: z.string().optional() }).catchall(z.unknown())

export class ClassroomError extends Error {
  constructor(message: string, readonly status?: number) { super(message) }
}

async function fetchPages<T>(token: string, path: string, key: string, query: Record<string, string>, schema: z.ZodType<T>) {
  const items: T[] = []
  const pages = new Set<string>()
  let pageToken: string | undefined
  do {
    const url = new URL(path, "https://classroom.googleapis.com/v1/")
    Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value))
    if (pageToken) url.searchParams.set("pageToken", pageToken)
    let response: Response
    try { response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20_000) }) }
    catch { throw new ClassroomError("Не вдалося з’єднатися з Classroom. Спробуйте ще раз.") }
    if (!response.ok) throw new ClassroomError(response.status === 401
      ? "Доступ до Classroom завершився. Підключіть Google знову."
      : "Не вдалося завантажити дані з Classroom.", response.status)
    try {
      const page = pageSchema.parse(await response.json())
      items.push(...z.array(schema).parse(page[key] ?? []))
      pageToken = page.nextPageToken || undefined
      if (pageToken && pages.has(pageToken)) throw new Error("Repeated page")
      if (pageToken) pages.add(pageToken)
    } catch { throw new ClassroomError("Classroom повернув некоректні дані. Спробуйте ще раз.") }
  } while (pageToken)
  return items
}

export function fetchCourses(token: string): Promise<Course[]> {
  return fetchPages(token, "courses", "courses", {
    studentId: "me", courseStates: "ACTIVE", fields: "nextPageToken,courses(id,name,section)",
  }, courseSchema)
}

export async function fetchCourseItems(token: string, course: Course): Promise<ClassroomItem[]> {
  const assignments = await fetchPages(token, `courses/${encodeURIComponent(course.id)}/courseWork`, "courseWork", {
    courseWorkStates: "PUBLISHED", fields: "nextPageToken,courseWork(id,title,alternateLink,workType)",
  }, assignmentSchema)
  return assignments.filter(item => item.workType === "ASSIGNMENT").map(item => ({
    id: `${course.id}:${item.id}`, title: item.title, url: item.alternateLink,
  }))
}

export function classroomErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Не вдалося завантажити Classroom. Спробуйте ще раз."
}
export function isUnauthorized(error: unknown) {
  return error instanceof ClassroomError && error.status === 401
}
