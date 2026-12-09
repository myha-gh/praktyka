import { useTasks } from "../hooks/use-tasks";
import H1 from "@/shared/components/typography/h1";
import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import BackButton from "@/shared/components/back-button";
import TaskTable from "@/features/project/components/task-table";
import AddTask from "@/features/project/components/add-task";
import { Project } from "@/shared/types/types";

export default function Projecte({ project }: { project: Project }) {
  const query = useTasks();
  const tasks = (query.data ?? []).filter(task => task.projectId === project.id);
  return (
    <>
      <div className="project-heading grid gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <H1 className="mb-0 min-w-0">{project.title}</H1>
            </div>
          </div>
          <div className="page-back mb-5">
            <BackButton />
          </div>
        </div>
        {project.archived && <P variant="muted">Проект в архіві</P>}
      </div>
      <H2 className="project-tasks-heading flex items-center gap-2 mb-2.5 text-sm/normal [&_span]:text-muted-foreground [&_span]:text-xs/normal [&_span]:font-normal">
        Завдання <span>{tasks.length}</span>
      </H2>
      <TaskTable tasks={tasks} addAction={<AddTask project={project} />} />

    </>
  );
}
