import type { Db } from "../db/client.ts"
import type { Repositories } from "./contracts.ts"
import { DrizzleAccountRepository } from "./drizzle-account-repository.ts"
import { DrizzleCalendarRepository } from "./drizzle-calendar-repository.ts"
import { DrizzleNoteRepository } from "./drizzle-note-repository.ts"
import { DrizzlePreferencesRepository } from "./drizzle-preferences-repository.ts"
import { DrizzleProjectRepository } from "./drizzle-project-repository.ts"
import { DrizzleTaskRepository } from "./drizzle-task-repository.ts"
import { DrizzleTeacherRepository } from "./drizzle-teacher-repository.ts"

export function createRepositories(db: Db): Repositories {
  return {
    accounts: new DrizzleAccountRepository(db),
    forOwner(ownerId) {
      return {
        projects: new DrizzleProjectRepository(db, ownerId),
        tasks: new DrizzleTaskRepository(db, ownerId),
        notes: new DrizzleNoteRepository(db, ownerId),
        calendar: new DrizzleCalendarRepository(db, ownerId),
        preferences: new DrizzlePreferencesRepository(db, ownerId),
        teachers: new DrizzleTeacherRepository(db, ownerId),
      }
    },
  }
}
