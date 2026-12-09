import { notFound, useParams } from "@tanstack/react-router";
import { useCallback } from "react";
import { useNotesQuery, useNoteActions } from "@/features/note/hooks/use-note-actions";
import P from "@/shared/components/typography/p";
import NoteEditor from "@/features/note/views/note-editor";
import BackButton from "@/shared/components/back-button";

export default function NotePage() {
  const { noteId } = useParams({ from: "/notes/$noteId" });
  const query = useNotesQuery();
  const actions = useNoteActions(noteId);
  const note = query.data?.find(note => note.id === noteId);
  const save = useCallback((value: { title: string; body: string }) => {
    if (!note) return Promise.reject(new Error("Нотатку не знайдено."));
    return actions.save({ ...note, ...value });
  }, [note, actions.save]);
  if (query.isPending) return <P role="status">Завантаження…</P>;
  if (query.isError) return <P role="alert">{query.error.message}</P>;
  if (!note) throw notFound();

  return (
    <section className="min-w-0" aria-label="Сторінка нотатки">
      <div className="mb-5">
        <BackButton fallbackTo="/notes" fallbackLabel="До нотаток" />
      </div>
      <NoteEditor
        key={`${note.projectId ?? "general"}/${noteId}`}
        note={note}
        onSave={save}
      />
    </section>
  );
}
