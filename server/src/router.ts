import { notesRouter } from "./routers/notes.ts"
import { calendarRouter } from "./routers/calendar.ts"
import { preferencesRouter } from "./routers/preferences.ts"
import { authRouter } from "./routers/auth.ts"
import { meRouter } from "./routers/me.ts"
import { projectsRouter } from "./routers/projects.ts"
import { tasksRouter } from "./routers/tasks.ts"
import { teachersRouter } from "./routers/teachers.ts"
import { createCallerFactory, router } from "./trpc.ts"

export const appRouter = router({
  auth: authRouter,
  notes: notesRouter,
  calendar: calendarRouter,
  preferences: preferencesRouter,
  me: meRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
  teachers: teachersRouter,
})

export type AppRouter = typeof appRouter

export const createCaller = createCallerFactory(appRouter)
