import H1 from "@/shared/components/typography/h1";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/shared/components/ui/button";
import ProjectsKanban from "@/features/project/components/projects-kanban";
import ProjectList from "@/features/project/components/projects-list";

export default function Projects() {
  const navigate = useNavigate();
  const view =
    useSearch({ strict: false, select: (search) => search.view }) ?? "list";

  return (
    <>
      <header className="project-page-header flex flex-wrap items-center justify-between gap-3 mb-5 [&_.page-title]:mb-0">
        <div className="project-list-heading flex flex-wrap justify-between items-center gap-3">
          <H1>Проекти</H1>
        </div>
        <div
          className="view-switch flex flex-wrap gap-0.75 [@media(max-width:767px)]:max-w-full [&_button]:text-muted-foreground [&_button[aria-pressed=true]]:bg-accent [&_button[aria-pressed=true]]:text-foreground"
          role="group"
          aria-label="Вигляд проектів"
        >
          <Button
            variant="ghost"
            aria-pressed={view === "list"}
            onClick={() =>
              void navigate({ to: "/projects", search: { view: "list" } })
            }
          >
            Список
          </Button>
          <Button
            variant="ghost"
            aria-pressed={view === "kanban"}
            onClick={() =>
              void navigate({ to: "/projects", search: { view: "kanban" } })
            }
          >
            Канбан
          </Button>
        </div>
      </header>
      {view === "kanban" ? <ProjectsKanban /> : <ProjectList />}
    </>
  );
}
