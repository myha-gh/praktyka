import { useTaskActions } from "../hooks/use-tasks"
import { SheetTrigger } from "@/shared/components/ui/sheet"
import AddRow from "@/shared/components/add-row"
import TaskEditor from "./task-editor"
import TaskSheet from "./task-sheet"
import { useUnsavedGuard } from "@/shared/hooks/use-unsaved-guard"
import { newTask } from "@/features/project/lib/task-editing"
import type { Project } from "@/shared/types/types"

export default function AddTask({ project }: { project: Project }) {
  const actions = useTaskActions()
  const { open, setOpen, setDirty, changeOpen } = useUnsavedGuard()

  return (
    <TaskSheet open={open} onOpenChange={changeOpen} title="Нове завдання" description={`Проект «${project.title}»`}
      trigger={<SheetTrigger asChild><AddRow>Додати завдання</AddRow></SheetTrigger>}>
      <TaskEditor onDirtyChange={setDirty} onCancel={() => changeOpen(false)} onSave={async draft => {
        await actions.create(newTask(project, draft))
        setOpen(false)
      }} />
    </TaskSheet>
  )
}
