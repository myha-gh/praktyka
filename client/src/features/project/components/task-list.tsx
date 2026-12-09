import Small from "@/shared/components/typography/small";
import type { ReactNode } from "react";
import type { SelectTask, Task } from "@/shared/types/types";
import TaskDueMenu from "./task-due-menu";
import TaskStatusMenu from "./task-status-menu";
import TaskDeleteAction from "./task-delete-action";

export default function TaskList({
  tasks,
  onSelect,
  addAction,
}: {
  tasks: Task[];
  addAction?: ReactNode;
  onSelect: SelectTask;
}) {
  return (
    <ul className="task-list" aria-label="Завдання">
      {tasks.map((task) => (
        <li key={task.id} className="task-row grid w-full grid-cols-[minmax(0,1fr)_minmax(118px,max-content)_32px] items-center gap-3 px-2.5 py-3 text-left hover:bg-sidebar-accent focus-visible:bg-sidebar-accent [&_span]:min-w-0 [&_svg]:flex-none max-[880px]:grid-cols-[minmax(0,1fr)_auto_32px] max-[767px]:grid-cols-[minmax(0,1fr)_auto_44px] max-[880px]:gap-x-2.5 max-[880px]:gap-y-1.75 task-list-entry group/task relative cursor-pointer has-[:focus-visible]:bg-sidebar-accent [&_.task-status-trigger]:relative [&_.task-status-trigger]:z-1 [&_.task-due-trigger]:relative [&_.task-due-trigger]:z-1 max-[880px]:[&>.task-delete-action]:col-start-3">
          <div className="task-row-title min-w-0 flex items-center gap-2 [&_strong]:font-[550] [&_strong]:wrap-anywhere">
            <TaskStatusMenu task={task} />
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button type="button" className="task-title-button flex flex-wrap items-center gap-2 min-w-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-3 focus-visible:rounded-[3px] after:absolute after:inset-0 after:content-['']" onClick={event => onSelect(task, event.currentTarget)}>
                <strong>{task.title}</strong>
                {task.projectTitle && <Small>{task.projectTitle}</Small>}
              </button>
            </div>
          </div>
          <div className="task-row-date flex items-center gap-2 text-muted-foreground text-xs/normal"><TaskDueMenu task={task} /></div>
          <TaskDeleteAction task={task} />
        </li>
      ))}
      {addAction && <li>{addAction}</li>}
    </ul>
  );
}
