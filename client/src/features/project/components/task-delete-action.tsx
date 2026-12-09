import DeleteAction from "@/shared/components/delete-action"
import { useTaskActions } from "../hooks/use-tasks"
import type { Task } from "@/shared/types/types"

export default function TaskDeleteAction({ task }: { task: Task }) {
  const actions = useTaskActions(task.id)
  const { projectId } = task
  if (!projectId) return null
  return (
    <DeleteAction key={`${projectId}:${task.id}`} className="task-delete-action relative z-1 flex [&>button:hover]:text-[#ed8d8d] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-120 [@media(hover:hover)]:has-[[data-delete-pending]]:opacity-100 [@media(hover:hover)]:group-hover/task:opacity-100 [@media(hover:hover)]:group-has-[:focus-visible]/task:opacity-100" label="Видалити завдання"
      ariaLabel={`Видалити завдання «${task.title}»`} errorMessage="Не вдалося видалити завдання."
      disabled={actions.pending} onDelete={() => actions.remove({ id: task.id, projectId })} />
  )
}
