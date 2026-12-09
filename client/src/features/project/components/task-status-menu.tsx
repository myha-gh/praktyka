import { DropdownMenu } from "radix-ui"
import { Check } from "lucide-react"
import { isStatus, statuses, statusOptions } from "@/features/project/lib/task-status"
import { useTaskActions } from "../hooks/use-tasks"
import type { Task } from "@/shared/types/types"

export default function TaskStatusMenu({ task }: { task: Task }) {
  const actions = useTaskActions(task.id)
  const { icon: Icon, label, color } = statuses[task.status]

  function changeStatus(value: string) {
    if (!isStatus(value) || !task.projectId || actions.pending) return
    void actions.update({ id: task.id, projectId: task.projectId, changes: { status: value } }).catch(() => {})
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="task-status-trigger inline-flex flex-none flex-row items-center justify-center size-7 min-h-7 p-1 rounded-[5px] cursor-pointer hover:bg-accent data-[state=open]:bg-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 pointer-coarse:min-h-11 pointer-coarse:min-w-11" disabled={!task.projectId || actions.pending}
          aria-label={`Змінити статус завдання «${task.title}»: ${label}`} style={{ color }}>
          <Icon size={16} aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="task-status-menu z-80 max-w-[calc(100vw-24px)] border border-border rounded-[10px] bg-card text-foreground shadow-[0_8px_25px_#0006] w-60 p-1.25" align="start" sideOffset={6} collisionPadding={12}
          onKeyDown={event => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
            const index = Number(event.key) - 1
            const option = statusOptions[index]
            if (option) {
              event.preventDefault()
              event.currentTarget.querySelector<HTMLElement>(`[data-status="${option.value}"]`)?.click()
            }
          }}>
          <DropdownMenu.Label className="task-status-menu-label px-2.5 py-2 text-muted-foreground text-xs">Змінити статус</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={task.status} onValueChange={changeStatus}>
            {statusOptions.map(({ value, label, icon: StatusIcon, color }, index) => (
              <DropdownMenu.RadioItem key={label} disabled={actions.pending} value={value} data-status={value} className="task-status-option flex items-center gap-2.5 min-h-9.5 px-2.5 py-2 rounded-[5px] text-sm cursor-pointer outline-none data-highlighted:bg-accent [&>svg]:flex-none pointer-coarse:min-h-11 [&_kbd]:ml-auto [&_kbd]:text-muted-foreground [&_kbd]:text-xs [&_.task-status-selected+kbd]:ml-0">
                <StatusIcon size={16} style={{ color }} aria-hidden="true" />
                <span>{label}</span>
                <DropdownMenu.ItemIndicator className="task-status-selected flex ml-auto"><Check size={16} aria-hidden="true" /></DropdownMenu.ItemIndicator>
                <kbd>{index + 1}</kbd>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
