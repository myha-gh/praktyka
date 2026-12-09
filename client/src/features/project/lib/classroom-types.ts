export type Course = { id: string; name: string; section?: string }
export type ClassroomItem = { id: string; title: string; url: string }
export type CourseItems = { course: Course; items: ClassroomItem[] }
export type ClassroomToken = { token: string; expiresAt: number }
