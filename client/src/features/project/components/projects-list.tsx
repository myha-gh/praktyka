import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { useState } from "react";
import CreateProjectDialog from "@/features/project/components/create-project-dialog";
import { useProjects } from "@/features/project/hooks/use-projects";
import ProjectRows from "@/features/project/components/project-row";

export default function ProjectList() {
  const { data: projects = [] } = useProjects();
  const active = projects.filter((project) => !project.archived);
  const archived = projects.filter((project) => project.archived);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  return (
    <>
      <section
        className="project-list-section [&+.project-list-section]:mt-6 [&_h2]:mb-2 [&>p]:py-2"
        aria-labelledby="active-projects"
      >
        <H2 id="active-projects">Активні проекти</H2>
        {!active.length && <P variant="muted">Активних проектів немає.</P>}
        <ProjectRows projects={active} onAdd={() => setOpenDialog(true)} />
      </section>
      <section
        className="project-list-section [&+.project-list-section]:mt-6 [&_h2]:mb-2 [&>p]:py-2"
        aria-labelledby="archived-projects"
      >
        <H2 id="archived-projects">Архів</H2>
        {archived.length ? (
          <ProjectRows projects={archived} />
        ) : (
          <P variant="muted">Архів порожній.</P>
        )}
      </section>
      <CreateProjectDialog
        open={openDialog}
        onChange={(state) => setOpenDialog(state)}
      />
    </>
  );
}
