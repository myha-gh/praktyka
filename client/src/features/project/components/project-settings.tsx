import { toast } from "sonner"
import { useRef, useState } from "react"
import { DropdownMenu } from "radix-ui"
import { Archive, ArchiveRestore, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useProjectActions } from "../hooks/use-projects"
import { useDeleteCountdown } from "@/shared/hooks/use-delete-countdown"
import { Button } from "@/shared/components/ui/button"
import ActionTooltip from "@/shared/components/action-tooltip"
import IconAction from "@/shared/components/icon-action"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/shared/components/ui/dialog"
import type { Project, ProjectValues } from "@/shared/types/types"
import { getProjectColor } from "@/features/project/lib/project-colors"
import ProjectForm from "./project-form"

export default function ProjectSettings({ project, inline = false }: { project: Project; inline?: boolean }) {
  const [editOpen, setEditOpen] = useState(false)
  const actions = useProjectActions(project.id)
  const navigate = useNavigate()
  const pathname = useRouterState({ select: state => state.location.pathname })
  const trigger = useRef<HTMLButtonElement>(null)
  const ArchiveIcon = project.archived ? ArchiveRestore : Archive
  const archiveLabel = project.archived ? "Відновити з архіву" : "Архівувати"
  const { remaining, toggle, cancel } = useDeleteCountdown(() => { void removeProject() }, !actions.pending)

  async function removeProject() {
    try {
      await actions.remove({ id: project.id })
    if (pathname === `/projects/${project.id}` || pathname.startsWith(`/projects/${project.id}/`)) void navigate({ to: "/projects", replace: true })
    } catch (error) { toast.error(error instanceof Error ? error.message : "Не вдалося видалити проект.") }
  }

  function toggleArchived() { void actions.save({ ...project, archived: !project.archived }).catch(() => {}) }

  async function saveProject(values: ProjectValues) {
    await actions.save({ ...project, ...values })
    setEditOpen(false)
  }

  return (
    <>
      {inline ? (
        <div className="project-row-actions flex gap-0.5 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-120 [@media(hover:hover)]:has-[[data-delete-pending]]:opacity-100">
          <IconAction ref={trigger} label="Редагувати" aria-label={`Редагувати проект «${project.title}»`}
            disabled={actions.pending} onClick={() => setEditOpen(true)}>
            <Pencil aria-hidden="true" />
          </IconAction>
          <IconAction label={archiveLabel} aria-label={`${archiveLabel}: «${project.title}»`}
            disabled={actions.pending} onClick={toggleArchived}>
            <ArchiveIcon aria-hidden="true" />
          </IconAction>
          <ActionTooltip label={remaining !== null ? "Скасувати видалення" : "Видалити проект"}>
            <Button type="button" variant={remaining !== null ? "destructive" : "ghost"} size="icon-sm"
              data-delete-pending={remaining !== null ? "" : undefined}
              aria-label={remaining !== null ? `Скасувати видалення проекту «${project.title}»: ${remaining} с` : `Видалити проект «${project.title}»`}
              disabled={actions.pending} onClick={toggle}>
              <span aria-live="polite" aria-atomic="true">{remaining ?? <Trash2 aria-hidden="true" />}</span>
            </Button>
          </ActionTooltip>
        </div>
      ) : (
        <DropdownMenu.Root onOpenChange={open => { if (!open) cancel() }}>
          <ActionTooltip label="Налаштування проекту">
            <DropdownMenu.Trigger asChild>
              <Button ref={trigger} variant="ghost" size="icon-sm" aria-label={`Налаштування проекту «${project.title}»`}>
                <MoreHorizontal aria-hidden="true" />
              </Button>
            </DropdownMenu.Trigger>
          </ActionTooltip>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={5} className="project-menu z-60 min-w-43.75 p-1 border border-border rounded-lg bg-card shadow-[0_8px_25px_#0006] **:[[role=menuitem]]:flex **:[[role=menuitem]]:items-center **:[[role=menuitem]]:gap-2 **:[[role=menuitem]]:px-2.25 **:[[role=menuitem]]:py-1.75 **:[[role=menuitem]]:rounded-[5px] **:[[role=menuitem]]:outline-none **:[[role=menuitem]]:cursor-pointer **:data-highlighted:bg-accent pointer-coarse:[&_[role=menuitem]]:min-h-11" onCloseAutoFocus={event => {
              if (editOpen) event.preventDefault()
            }}>
              <DropdownMenu.Item disabled={actions.pending} onSelect={() => setEditOpen(true)}>
                <Pencil size={15} aria-hidden="true" />Редагувати
              </DropdownMenu.Item>
              <DropdownMenu.Item disabled={actions.pending} onSelect={toggleArchived}>
                <ArchiveIcon size={15} aria-hidden="true" />{archiveLabel}
              </DropdownMenu.Item>
              <DropdownMenu.Item disabled={actions.pending} onSelect={event => { event.preventDefault(); toggle() }} className="text-red-400">
                <span aria-live="polite" aria-atomic="true" className="inline-flex items-center gap-2">
                  {remaining !== null ? `${remaining} · Скасувати` : <><Trash2 size={15} aria-hidden="true" />Видалити проект</>}
                </span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      )}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto" onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus()
        }}>
          <DialogTitle>Редагувати проект</DialogTitle>
          <DialogDescription>Назва проекту відповідає назві дисципліни.</DialogDescription>
          <ProjectForm defaultTitle={project.title} initialColor={getProjectColor(project).id}
            submitLabel="Зберегти" onSave={saveProject} />
        </DialogContent>
      </Dialog>
    </>
  )
}
