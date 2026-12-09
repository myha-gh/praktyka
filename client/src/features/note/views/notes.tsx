import { ChevronDown, Search } from "lucide-react";
import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { Input } from "@/shared/components/ui/input";
import NotesList from "@/features/note/components/notes-list";
import { useNotesOverview } from "../hooks/use-notes-overview";

function Notes() {
  const {
    projects,
    entries,
    visibleNotes,
    query,
    setQuery,
    source,
    setSource,
    addNote,
    deleteNote,
  } = useNotesOverview();
  return (
    <section aria-label="Усі нотатки">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <H2>Нотатки</H2>
        <div className="m-0 flex min-w-0 flex-[1_1_360px] flex-wrap gap-2.5">
          <div className="relative flex-[1_1_200px]">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-2.75 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              className="pl-8.5"
              aria-label="Пошук нотаток"
              placeholder="Знайти нотатку…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="relative min-w-0 max-w-full flex-[0_1_220px] max-[480px]:flex-[1_1_100%]">
            <select
              className="notes-source h-9 w-full appearance-none rounded-md border border-border bg-background pr-9 pl-2.5 text-foreground [font:inherit] pointer-coarse:min-h-11 min-w-0 max-w-full max-[767px]:text-base"
              aria-label="Джерело нотаток"
              value={source}
              onChange={(event) => setSource(event.target.value)}
            >
              <option value="all">Усі нотатки</option>
              <option value="general">Нотатки без проектів</option>
              {projects.map((project) => (
                <option key={project.id} value={`project:${project.id}`}>
                  {project.title}
                  {project.archived ? " (в архіві)" : ""}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>
      </header>
      {!visibleNotes.length && (
        <P variant="muted">
          {entries.length
            ? "За цим запитом нотаток не знайдено."
            : "Нотаток ще немає."}
        </P>
      )}
      <NotesList notes={visibleNotes} onAdd={addNote} onDelete={deleteNote} />
    </section>
  );
}

export default Notes;
