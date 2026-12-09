import H2 from "@/shared/components/typography/h2";
import { Link } from "@tanstack/react-router";
import H3 from "@/shared/components/typography/h3";
import Small from "@/shared/components/typography/small";
import P from "@/shared/components/typography/p";
import { useEffect, useRef } from "react"
import { createCalendarTaskDraggable } from "../lib/calendar-task-drag"
import { GripVertical } from "lucide-react"
import { displayDate } from "@/features/project/lib/project-tasks"
import { sortByCreatedAt } from "@/shared/lib/creation-order"
import type { Project, Task } from "@/shared/types/types"

export default function CalendarTasks({ projects, tasks, scheduled }: {
  projects: Project[]
  tasks: Task[]
  scheduled: Set<string>
}) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!panel.current) return
    const draggable = createCalendarTaskDraggable(panel.current)
    return () => draggable.destroy()
  }, [])

  return (
    <aside className="calendar-tasks flex flex-col h-full min-h-0 px-3 pt-3 pb-(--calendar-bottom)" aria-label="Завдання проектів">
      <div className="calendar-tasks-heading flex items-center justify-between gap-2 min-h-8 pr-9 [&_h2]:flex [&_h2]:gap-2 [&_h2]:items-baseline [&_h2]:text-sm [&_h2]:font-semibold [&_h2_span]:text-xs [&_h2_span]:font-normal">
        <H2>Завдання <span className="muted text-muted-foreground">{tasks.length}</span></H2>
      </div>
      <P variant="muted" className="mt-2 mb-4 text-xs leading-normal">Перетягніть завдання на потрібний час у календарі.</P>
      <div ref={panel} className="calendar-tasks-list mt-3 overflow-y-auto overscroll-contain min-h-0">
        {!tasks.length && <P variant="muted">Немає невиконаних завдань.</P>}
        {projects.filter(project => !project.archived).map(project => {
          const projectTasks = sortByCreatedAt(tasks.filter(task => task.projectId === project.id))
          if (!projectTasks.length) return null
          return (
            <section key={project.id} className="calendar-task-group [&+.calendar-task-group]:mt-5 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-1.75 [&_h3]:mb-2 [&_h3]:text-xs [&_h3]:font-medium [&_h3]:wrap-anywhere" aria-label={project.title}>
              <H3>
                <span className="calendar-project-dot shrink-0 size-1.5 rounded-full" style={{ background: project.color ?? "var(--muted-foreground)" }} />
                <Link to="/projects/$projectId" params={{ projectId: project.id }} className="rounded-sm underline decoration-transparent underline-offset-3 hover:decoration-current focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2">
                  {project.title}
                </Link>
              </H3>
              {projectTasks.map(task => (
                <div key={task.id} className="calendar-task-card mb-1.5 flex min-w-0 cursor-grab touch-pan-y gap-1.5 rounded-lg border border-border bg-card px-2 py-2.5 text-left hover:bg-accent" data-task-id={task.id} data-title={task.title}>
                  <GripVertical className="calendar-task-grip w-3.25 h-4 shrink-0 text-muted-foreground mt-px" aria-hidden="true" />
                  <span className="calendar-task-copy grid gap-1 min-w-0 [&_small]:text-[10px]">
                    <span className="calendar-task-title text-xs leading-normal wrap-anywhere">{task.title}</span>
                    {task.due && <Small className="muted text-muted-foreground">{displayDate(task)}</Small>}
                    {scheduled.has(task.id) && <Small className="calendar-task-scheduled text-[#b298e6]">Заплановано</Small>}
                  </span>
                </div>
              ))}
            </section>
          )
        })}
      </div>
    </aside>
  )
}
