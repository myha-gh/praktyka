import { and, eq } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { teachers } from "../db/schema.ts"
import type { Teacher, TeacherRepository } from "./contracts.ts"

const columns = {
  id: teachers.id,
  fullName: teachers.fullName,
  notes: teachers.notes,
  email: teachers.email,
}

export class DrizzleTeacherRepository implements TeacherRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async list(): Promise<Teacher[]> {
    return this.db.select(columns).from(teachers)
      .where(eq(teachers.ownerId, this.ownerId))
      .orderBy(teachers.fullName)
  }

  async save(teacher: Teacher): Promise<Teacher | undefined> {
    const [row] = await this.db.insert(teachers)
      .values({ ...teacher, ownerId: this.ownerId })
      .onConflictDoUpdate({
        target: teachers.id,
        set: { fullName: teacher.fullName, notes: teacher.notes, email: teacher.email },
        setWhere: eq(teachers.ownerId, this.ownerId),
      })
      .returning(columns)
    return row
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(teachers)
      .where(and(eq(teachers.id, id), eq(teachers.ownerId, this.ownerId)))
      .returning({ id: teachers.id })
    return rows.length > 0
  }
}
