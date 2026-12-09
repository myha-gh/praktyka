import { useTaskActions } from "../hooks/use-tasks"
import P from "@/shared/components/typography/p";
import { useRef, useState } from "react"
import { Popover } from "radix-ui"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { displayDate, effectiveDue } from "@/features/project/lib/project-tasks"
import { dueChanges } from "@/features/project/lib/task-editing"
import { calendarDate, deadlineDays, deadlineMonth, deadlineWeekdays } from "@/features/project/lib/deadline-calendar"
import type { Task } from "@/shared/types/types"

export default function TaskDueMenu({ task }: { task: Task }) {
  const actions = useTaskActions(task.id)
  const [open, setOpen] = useState(false)
  const content = useRef<HTMLDivElement>(null)
  const [month, setMonth] = useState(() => deadlineMonth(effectiveDue(task)))
  const selected = effectiveDue(task)?.slice(0, 10)
  const today = calendarDate(new Date())
  const days = deadlineDays(month)

  async function save(value: string) {
    if (!task.projectId || actions.pending) return
    try { await actions.update({ id: task.id, projectId: task.projectId, changes: dueChanges(value) }); setOpen(false) }
    catch {   }
  }

  return (
    <Popover.Root open={open} onOpenChange={value => {
      if (value) setMonth(deadlineMonth(effectiveDue(task)))
      setOpen(value)
    }}>
      <Popover.Trigger asChild>
        <button type="button" className="task-due-trigger inline-flex flex-row items-center gap-2 w-auto min-h-7 px-1 py-0.75 rounded-[5px] text-muted-foreground text-xs text-left cursor-pointer [&_svg]:flex-none hover:bg-accent hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-default pointer-coarse:min-h-11" disabled={!task.projectId || actions.pending}
          aria-label={`Змінити дедлайн завдання «${task.title}»: ${displayDate(task)}`}>
          <CalendarDays size={14} aria-hidden="true" />{displayDate(task)}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content ref={content} className="task-due-calendar z-80 max-w-[calc(100vw-24px)] border border-border rounded-[10px] bg-card text-foreground shadow-[0_8px_25px_#0006] w-73 p-3 [&_button]:cursor-pointer [&_button:hover]:bg-accent [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-ring [&_button:focus-visible]:outline-offset-2" align="start" sideOffset={6} collisionPadding={12}
          aria-label="Дедлайн завдання"
          onOpenAutoFocus={event => {
            event.preventDefault()
            const target = selected || today
            content.current?.querySelector<HTMLButtonElement>(`button[data-date="${target}"]`)?.focus()
          }}>
          <P className="task-due-label mt-0 mb-2 text-muted-foreground text-xs">Дедлайн завдання</P>
          <div className="task-due-month flex items-center justify-between gap-2 text-sm [&_button]:flex [&_button]:items-center [&_button]:justify-center [&_button]:size-8 [&_button]:rounded-[5px] pointer-coarse:[&_button]:min-h-10">
            <button type="button" aria-label="Попередній місяць" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span aria-live="polite">{new Intl.DateTimeFormat("uk", { month: "long", year: "numeric" }).format(month)}</span>
            <button type="button" aria-label="Наступний місяць" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <table className="task-due-days w-full mt-2 table-fixed border-spacing-0.5 text-[13px] [&_th]:h-7 [&_th]:text-muted-foreground [&_th]:font-normal [&_td]:p-0 [&_td]:text-center [&_button]:w-full [&_button]:h-8 [&_button]:rounded-[5px] [&_button[data-outside]]:text-muted-foreground [&_button[data-outside]]:opacity-60 [&_button[aria-current=date]]:shadow-[inset_0_0_0_1px_var(--ring)] [&_button[aria-pressed=true]]:bg-(--green) [&_button[aria-pressed=true]]:text-background [&_button[aria-pressed=true]]:opacity-100 pointer-coarse:[&_button]:min-h-10" aria-label="Оберіть дату дедлайну">
            <thead><tr>{deadlineWeekdays.map(day => <th key={day} scope="col">{day}</th>)}</tr></thead>
            <tbody>{Array.from({ length: 6 }, (_, week) => (
              <tr key={week}>{days.slice(week * 7, week * 7 + 7).map(day => {
                const value = calendarDate(day)
                return (
                  <td key={value}>
                    <button type="button" data-date={value} data-outside={day.getMonth() !== month.getMonth() || undefined}
                      aria-label={new Intl.DateTimeFormat("uk", { dateStyle: "full" }).format(day)}
                      aria-pressed={selected === value} aria-current={today === value ? "date" : undefined}
                      disabled={actions.pending} onClick={() => void save(value)}>{day.getDate()}</button>
                  </td>
                )
              })}</tr>
            ))}</tbody>
          </table>
          <div className="task-due-actions flex justify-between gap-1 mt-2 pt-2 border-t border-border [&_button]:p-1.5 [&_button]:rounded-[5px] [&_button]:text-xs pointer-coarse:[&_button]:min-h-11">
            <button type="button" disabled={actions.pending} onClick={() => void save(today)}>Сьогодні</button>
            <button type="button" disabled={actions.pending} onClick={() => void save("")}>Без дедлайну</button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
