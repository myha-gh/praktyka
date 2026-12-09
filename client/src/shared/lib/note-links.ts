export function noteTitle(note: { title: string }) {
  return note.title.trim() || "Без назви"
}

export function noteLink(noteId: string) {
  return {
    to: "/notes/$noteId" as const,
    params: { noteId },
  }
}
