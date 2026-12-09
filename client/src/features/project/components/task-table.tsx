import type { ReactNode } from "react";
import P from "@/shared/components/typography/p";
import type { Task } from "@/shared/types/types";
import { useTaskSelection } from "../hooks/use-task-selection";
import TaskList from "./task-list";
import TaskPanel from "./task-panel";

export default function TaskTable({ tasks, addAction }: { tasks: Task[]; addAction?: ReactNode }) {
  const selection = useTaskSelection(tasks);

  return (
    <>
      {!selection.tasks.length && !addAction ? (
        <P variant="muted">Завдань ще немає.</P>
      ) : (
        <TaskList tasks={selection.tasks} onSelect={selection.openEditor} addAction={addAction} />
      )}
      <TaskPanel selection={selection} />
    </>
  );
}
