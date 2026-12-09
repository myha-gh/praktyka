import { useRecordPending } from "@/shared/hooks/use-resource-query";
import { Link } from "@tanstack/react-router";
import { Folder, StickyNote } from "lucide-react";
import DeleteAction from "@/shared/components/delete-action";
import { noteLink, noteTitle } from "@/shared/lib/note-links";
import type { NoteEntry } from "@/shared/types/types";

export default function NoteRow({ note, onDelete }: {
  note: NoteEntry;
  onDelete: (note: NoteEntry) => Promise<unknown>;
}) {
  const pending = useRecordPending("notes", note.id);
  return (
    <li className={`group grid items-center gap-2 pr-2 hover:bg-sidebar-accent focus-within:bg-sidebar-accent ${note.sourceLabel ? "grid-cols-[minmax(0,1fr)_minmax(0,150px)_auto] max-[540px]:grid-cols-[minmax(0,1fr)_minmax(0,100px)_auto]" : "grid-cols-[minmax(0,1fr)_auto]"}`}>
      <Link className="grid grid-cols-[16px_minmax(0,1fr)] items-center gap-2.5 px-2.5 py-3 hover:bg-sidebar-accent focus-visible:bg-sidebar-accent" {...noteLink(note.id)}>
        <StickyNote size={16} className="text-muted-foreground" aria-hidden="true" />
        <div className="grid min-w-0 gap-0.5">
          <strong className="truncate">{noteTitle(note)}</strong>
        </div>
      </Link>
      {note.sourceLabel && (
        note.projectId ? (
          <Link
            to="/projects/$projectId"
            params={{ projectId: note.projectId }}
            className="inline-flex min-h-7 min-w-0 max-w-full items-center gap-2 rounded-[5px] p-1 text-left text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label={`До проекту «${note.sourceLabel}»`}
            title={note.sourceLabel}
          >
            <span className="inline-grid size-5 flex-none place-items-center rounded-full bg-accent" aria-hidden="true">
              <Folder size={12} />
            </span>
            <span className="truncate">{note.sourceLabel}</span>
          </Link>
        ) : (
          <span className="truncate p-1 text-xs text-muted-foreground">{note.sourceLabel}</span>
        )
      )}
      <DeleteAction
        className="flex [&>button:hover]:text-[#ed8d8d] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-120 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100"
        label="Видалити нотатку"
        ariaLabel={`Видалити нотатку «${noteTitle(note)}»`}
        errorMessage="Не вдалося видалити нотатку."
        disabled={pending}
        onDelete={() => onDelete(note)}
      />
    </li>
  );
}
