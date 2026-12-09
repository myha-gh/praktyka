import AddRow from "@/shared/components/add-row";
import NoteRow from "@/features/note/components/note-row";
import type { NoteEntry } from "@/shared/types/types";

export default function NotesList({ notes, onAdd, onDelete }: {
  notes: readonly NoteEntry[];
  onAdd: () => void;
  onDelete: (note: NoteEntry) => Promise<unknown>;
}) {
  return (
    <ul aria-label="Список нотаток">
      {notes.map((note) => (
        <NoteRow key={`${note.projectId ?? "general"}/${note.id}`} note={note} onDelete={onDelete} />
      ))}
      <li><AddRow onClick={onAdd}>Нова нотатка</AddRow></li>
    </ul>
  );
}
