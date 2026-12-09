import { Project } from "@/shared/types/types";
import { Link } from "@tanstack/react-router";
import ProjectColorDot from "./project-color-dot";
import ProjectSettings from "./project-settings";
import AddRow from "@/shared/components/add-row";

export default function ProjectRows({
  projects,
  onAdd,
}: {
  projects: Project[];
  onAdd?: () => void;
}) {
  return (
    <ul className="project-list [&_li]:grid [&_li]:grid-cols-[minmax(0,1fr)_auto] [&_li]:items-center [&_li]:pr-2 [&_a]:flex [&_a]:flex-wrap [&_a]:items-center [&_a]:gap-x-3 [&_a]:gap-y-2 [&_a]:px-2.5 [&_a]:py-3 [&_li:hover]:bg-sidebar-accent [&_li:has(:focus-visible)]:bg-sidebar-accent [&_strong]:wrap-anywhere [&_small]:wrap-anywhere [@media(hover:hover)]:[&_li:is(:hover,:focus-within)_.project-row-actions]:opacity-100 max-[767px]:[&_a]:min-w-0 max-[767px]:[&_strong]:min-w-0">
      {projects.map((project) => (
        <li key={project.id}>
          <Link to="/projects/$projectId" params={{ projectId: project.id }}>
            <ProjectColorDot project={project} />
            <strong>{project.title}</strong>
          </Link>
          <ProjectSettings project={project} inline />
        </li>
      ))}
      {onAdd && (
        <li className="block! p-0!">
          <AddRow onClick={onAdd}>Новий проект</AddRow>
        </li>
      )}
    </ul>
  );
}