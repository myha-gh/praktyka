import { useTaskActions } from "../hooks/use-tasks";
import { useProjects } from "@/features/project/hooks/use-projects";
import { taskDraftFields } from "@/features/project/lib/task-editing";
import type { useTaskSelection } from "../hooks/use-task-selection";
import TaskEditor from "./task-editor";
import TaskDetails from "./task-details";
import TaskSheet from "./task-sheet";

export default function TaskPanel({ selection }: { selection: ReturnType<typeof useTaskSelection> }) {
  const { data: projects = [] } = useProjects();
  const { selected, open, changeOpen, setOpen, setDirty, taskTrigger } = selection;
  const actions = useTaskActions(selected?.id);
  const project = selected && projects.find((project) => project.id === selected.projectId);

  return (
    <TaskSheet
      open={open && !!selected}
      onOpenChange={changeOpen}
      title="Редагувати завдання"
      description={project ? `Проект «${project.title}»` : selected?.title}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        taskTrigger.current?.focus();
      }}
    >
      {selected && project && (
        <TaskEditor
          key={selected.id}
          task={selected}
          onDirtyChange={setDirty}
          onCancel={() => changeOpen(false)}
          onSave={async (draft) => {
            await actions.update({ id: selected.id, projectId: project.id, changes: taskDraftFields(draft) });
            setOpen(false);
          }}
        />
      )}
      {selected && <TaskDetails task={selected} showDetails={!project} />}
    </TaskSheet>
  );
}
