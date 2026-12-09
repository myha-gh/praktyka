import P from "@/shared/components/typography/p";
import type { Task, TaskStatus } from "@/shared/types/types";
import { useTaskSelection } from "../hooks/use-task-selection";
import TaskBoard from "./task-board";
import TaskPanel from "./task-panel";

export default function TaskKanban({
  tasks,
  onMove,
}: {
  tasks: Task[];
  onMove?: (task: Task, status: TaskStatus) => void;
}) {
  const selection = useTaskSelection(tasks);

  return (
    <>
      {!selection.tasks.length ? (
        <P variant="muted">Завдань ще немає.</P>
      ) : (
        <TaskBoard
          tasks={selection.tasks}
          onSelect={selection.openEditor}
          onMove={onMove}
        />
      )}
      <TaskPanel selection={selection} />
    </>
  );
}
