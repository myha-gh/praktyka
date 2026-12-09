import { useState } from "react";
import { useResourceQuery } from "@/shared/hooks/use-resource-query";
import { projectsQuery } from "@/shared/lib/data-queries";
import { useNotes } from "@/features/note/hooks/use-notes";

export function useNotesOverview() {
  const { data: projects = [] } = useResourceQuery(projectsQuery);
  const { notes, addNote, deleteNote } = useNotes([undefined, ...projects.map((project) => project.id)]);
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const entries = notes.map((note) => ({
    ...note,
    sourceLabel: projects.find((project) => project.id === note.projectId)?.title || "Загальна нотатка",
  }));
  const search = query.trim().toLocaleLowerCase("uk");
  const visibleNotes = entries.filter((note) =>
    (source === "all" || (source === "general" ? !note.projectId : source === `project:${note.projectId}`)) &&
    (!search || `${note.title} ${note.body} ${note.sourceLabel}`.toLocaleLowerCase("uk").includes(search)),
  );

  return {
    projects, entries, visibleNotes, deleteNote,
    query, setQuery, source, setSource,
    addNote: () => addNote(source.startsWith("project:") ? source.slice(8) : undefined),
  };
}
