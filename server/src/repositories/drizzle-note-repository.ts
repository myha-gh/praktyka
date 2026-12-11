import { and, eq } from "drizzle-orm"
import type { Db } from "../db/client.ts"
import { notes } from "../db/schema.ts"
import type { Note, NoteInput, NoteRepository } from "./contracts.ts"
import { requireProject } from "./project-access.ts"
import { RepositoryError } from "./repository-error.ts"

function noteRecord(row: typeof notes.$inferSelect): Note {
  return { id: row.id, projectId: row.projectId ?? undefined, title: row.title, body: row.body,
    createdAt: row.createdAt.toISOString() }
}

export class DrizzleNoteRepository implements NoteRepository {
  constructor(private readonly db: Db, private readonly ownerId: string) {}

  async list(): Promise<Note[]> {
    const rows = await this.db.select().from(notes).where(eq(notes.ownerId, this.ownerId))
    return rows.map(noteRecord)
  }

  async get(id: string): Promise<Note> {
    const [row] = await this.db.select().from(notes).where(and(eq(notes.id, id), eq(notes.ownerId, this.ownerId)))
    if (!row) throw new RepositoryError("NOT_FOUND", "Нотатку не знайдено.")
    if (row.projectId) await requireProject(this.db, row.projectId, this.ownerId)
    return noteRecord(row)
  }

  async save(input: NoteInput): Promise<Note> {
    return this.db.transaction(async tx => {
      if (input.projectId) await requireProject(tx, input.projectId, this.ownerId, true)
      const values = { title: input.title, body: input.body, projectId: input.projectId ?? null }
      const [row] = await tx.insert(notes).values({ id: input.id, ownerId: this.ownerId, ...values })
        .onConflictDoUpdate({ target: notes.id, set: values, setWhere: eq(notes.ownerId, this.ownerId) }).returning()
      if (!row) throw new RepositoryError("FORBIDDEN")
      return noteRecord(row)
    })
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(notes).where(and(eq(notes.id, id), eq(notes.ownerId, this.ownerId)))
  }
}
