import { useMutationState } from "@tanstack/react-query";
import H2 from "@/shared/components/typography/h2";
import { Link } from "@tanstack/react-router";
import Small from "@/shared/components/typography/small";
import { Card } from "@/shared/components/ui/card";
import type { SelectTask, Task, TaskStatus } from "@/shared/types/types";
import { statusOptions } from "@/features/project/lib/task-status";
import { useTaskDrag } from "@/features/project/hooks/use-task-drag";
import TaskDueMenu from "./task-due-menu";
import TaskStatusMenu from "./task-status-menu";
import TaskDeleteAction from "./task-delete-action";

export default function TaskBoard({
  tasks,
  onSelect,
  onMove,
}: {
  tasks: Task[];
  onSelect: SelectTask;
  onMove?: (task: Task, status: TaskStatus) => void;
}) {
  const pendingIds = useMutationState({ filters: { mutationKey: ["tasks", "write"], status: "pending" }, select: mutation => (mutation.state.variables as { id: string }).id });
  const { drag, onPointerDown, onClickCapture } = useTaskDrag(onMove);

  return (
    <div className="min-w-0 max-w-full overflow-x-auto pb-2 snap-x snap-proximity scroll-px-px [&>.board]:grid-cols-[repeat(3,minmax(260px,1fr))]! [&_.lane]:min-w-0 [&_.lane]:min-h-61.25! [&_.lane]:snap-start [&_.task-card]:min-w-0 [&_.task-card]:wrap-anywhere [&_.task-due-trigger]:max-w-full" role="region" aria-label="Канбан завдань" tabIndex={0}>
      <div className="board grid grid-cols-3 gap-3 [@media(max-width:570px)]:grid-cols-1 data-dragging:cursor-grabbing data-dragging:**:cursor-grabbing" data-dragging={drag ? "" : undefined}>
        {statusOptions.map(({ value, label, icon: Icon, color }) => {
          const items = tasks.filter((task) => task.status === value);
          return (
            <section className="lane flex flex-col gap-1.25 min-h-61.25 p-2.25 rounded-lg bg-[#19191b] [@media(max-width:570px)]:min-h-0 data-drop-target:shadow-[inset_0_0_0_1px_var(--ring)] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h2]:px-1 [&_h2]:pt-0.75 [&_h2]:pb-2 [&_h2]:text-[13px] [&_h2_span]:text-muted-foreground [&_h2_span]:font-normal" key={label} data-lane-status={value} data-drop-target={drag?.over === value ? "" : undefined}>
              <H2>
                <Icon size={16} style={{ color }} />
                {label}
                <span>{items.length}</span>
              </H2>
              {items.map((task) => {
                const key = task.id;
                const dragged = drag?.key === key;
                const saving = pendingIds.includes(task.id);
                const taskIdentifier = task.createdAt ? undefined : task.id;
                return (
                  <Card
                    key={key}
                    className="task-card group/task relative [&_.task-delete-action>button]:inline-flex [&_.task-delete-action>button]:flex-row [&_.task-delete-action>button]:items-center [&_.task-delete-action>button]:justify-center [&_.task-delete-action>button]:size-8 [&_.task-delete-action>button]:min-h-8 [&_.task-delete-action>button]:p-2 [&_.task-delete-action>button]:rounded-[5px] pointer-coarse:[&_.task-delete-action>button]:min-h-11 pointer-coarse:[&_.task-delete-action>button]:min-w-11 p-0 gap-0 border-border rounded-md shadow-none [&:hover:not(:has(button:not(.task-card-content):hover))]:bg-[#262a29] [&_strong]:font-[550] data-draggable:cursor-grab data-draggable:touch-manipulation data-draggable:[-webkit-touch-callout:none] data-draggable:select-none data-dragged:relative data-dragged:z-30 data-dragged:pointer-events-none data-dragged:shadow-[0_10px_28px_#0008]"
                    data-draggable={onMove && !saving ? "" : undefined}
                    data-dragged={dragged ? "" : undefined}
                    style={dragged ? { transform: `translate(${drag.x}px, ${drag.y}px)` } : undefined}
                    onPointerDown={(event) => {
                      if (saving || (event.target as Element).closest("a, button:not(.task-card-content)")) return;
                      onPointerDown(event, task);
                    }}
                    onClickCapture={onClickCapture}
                    onClick={(event) => {
                      if ((event.target as Element).closest("a, button")) return;
                      const trigger = event.currentTarget.querySelector<HTMLButtonElement>(".task-card-content");
                      if (trigger) onSelect(task, trigger);
                    }}
                  >
                    <div className="task-card-controls flex items-center justify-between px-2 pt-1">
                      <TaskStatusMenu task={task} />
                      <TaskDeleteAction task={task} />
                    </div>
                    <div className="flex min-h-23.5 flex-col items-stretch gap-1.75 p-2.5">
                      {(task.projectTitle || taskIdentifier) && (
                        <Small>
                          {task.projectId && task.projectTitle ? (
                            <Link to="/projects/$projectId" params={{ projectId: task.projectId }} className="cursor-pointer rounded-sm underline decoration-transparent underline-offset-3 hover:decoration-current focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2">
                              {task.projectTitle}
                            </Link>
                          ) : task.projectTitle}
                          {task.projectTitle && taskIdentifier && " · "}
                          {taskIdentifier}
                        </Small>
                      )}
                      <button
                        className="task-card-content flex w-full flex-1 flex-col items-stretch gap-1.75 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                        type="button" disabled={saving}
                        onClick={(event) => onSelect(task, event.currentTarget)}
                      >
                        <strong>{task.title}</strong>
                      </button>
                    </div>
                    <div className="task-meta flex items-center gap-1.25 justify-between flex-wrap mt-auto text-muted-foreground text-xs/normal [&>span]:flex [&>span]:items-center [&>span]:gap-1.25 px-2.5 pb-2.5">
                      <TaskDueMenu task={task} />
                    </div>
                  </Card>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
