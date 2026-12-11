import { eq } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { userPreferences } from "../db/schema.ts"
import type { Preferences, PreferencesRepository } from "./contracts.ts"

export class DrizzlePreferencesRepository implements PreferencesRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async get(): Promise<Preferences> {
    const [row] = await this.db.select().from(userPreferences).where(eq(userPreferences.userId, this.ownerId))
    return {
      hiddenSubjects: row?.hiddenSubjects ?? [],
      minutes: { focus: row?.focusMinutes ?? 25, break: row?.breakMinutes ?? 5 },
    }
  }

  async patch(input: Partial<Preferences>): Promise<void> {
    if (input.hiddenSubjects !== undefined || input.minutes !== undefined) {
      const values = {
        hiddenSubjects: input.hiddenSubjects, focusMinutes: input.minutes?.focus, breakMinutes: input.minutes?.break,
      }
      await this.db.insert(userPreferences).values({ userId: this.ownerId, ...values })
        .onConflictDoUpdate({ target: userPreferences.userId, set: values })
    }
  }
}
