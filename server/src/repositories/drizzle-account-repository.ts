import { and, eq, gt } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { sessions, users } from "../db/schema.ts"
import type { AccountRepository, Group, User } from "./contracts.ts"

export class DrizzleAccountRepository implements AccountRepository {
  constructor(private readonly db: Db) {}

  async upsertUser(user: Pick<User, "id" | "googleSubject" | "email" | "displayName">): Promise<User> {
    const [row] = await this.db.insert(users).values(user)
      .onConflictDoUpdate({
        target: users.googleSubject,
        set: { email: user.email, displayName: user.displayName },
      }).returning()
    return row!
  }

  async findSessionUser(hash: Buffer, now: Date): Promise<User | null> {
    const [row] = await this.db.select({ user: users }).from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, hash), gt(sessions.expiresAt, now)))
    return row?.user ?? null
  }

  async createSession(session: { tokenHash: Buffer; userId: string; expiresAt: Date }): Promise<void> {
    await this.db.insert(sessions).values(session)
  }

  async deleteSession(hash: Buffer): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, hash))
  }

  async setGroup(userId: string, group: Group): Promise<void> {
    await this.db.update(users).set({
      groupFaculty: group.faculty, groupId: group.id,
      groupCourse: group.course, groupName: group.name,
    }).where(eq(users.id, userId))
  }
}
