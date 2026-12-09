import { useRecordPending } from "@/shared/hooks/use-resource-query";
import { useNotes } from "@/features/note/hooks/use-notes";
import NotesList from "@/features/note/components/notes-list";
import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import ClassroomImport from "@/features/project/components/classroom-import";
import ProjectSettings from "@/features/project/components/project-settings";
import PageLayout from "@/shared/components/page-layout";
import { useProjects } from "@/features/project/hooks/use-projects";
import {
  notFound,
  useNavigate,
  useParams,
  useSearch,
} from "@tanstack/react-router";
import Project from "@/features/project/views/project";

function ProjectPage() {
  const { projectId } = useParams({ from: "/projects/$projectId" });
  const query = useProjects();
  const projects = query.data ?? [];
  const notes = useNotes([projectId]);
  const saving = useRecordPending("projects", projectId);
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const project = projects.find((item) => item.id === projectId);
  if (query.isPending) return <P role="status">Завантаження…</P>;
  if (query.isError) return <P role="alert">{query.error.message}</P>;
  if (!project && (query.isFetching || saving)) return <P role="status">Завантаження…</P>;
  if (!project) throw notFound();
  return (
    <PageLayout
      actions={
        <>
          <ClassroomImport
            project={project}
            initialOpen={search.import === "classroom"}
            onOpened={() =>
              void navigate({
                to: "/projects/$projectId",
                params: { projectId: project.id },
                search: {},
                replace: true,
              })
            }
          />
          <ProjectSettings project={project} />
        </>
      }
    >
      <Project project={project} />
      <section className="mt-8" aria-label="Нотатки проекту">
        <header className="mb-4"><H2>Нотатки проекту</H2></header>
        {!notes.notes.length && <P variant="muted">Нотаток ще немає.</P>}
        <NotesList notes={notes.notes} onAdd={() => void notes.addNote(projectId).catch(() => {})} onDelete={notes.deleteNote} />
      </section>
    </PageLayout>
  );
}

export default ProjectPage;
