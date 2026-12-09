import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { useProjectActions } from "../hooks/use-projects";
import { randomProjectColor } from "@/features/project/lib/project-colors";
import type { ProjectValues } from "@/shared/types/types";
import ProjectForm from "./project-form";

export default function CreateProjectDialog({
  open,
  onChange,
}: {
  open: boolean;
  onChange: (state: boolean) => void;
}) {
  const actions = useProjectActions();
  const navigate = useNavigate();
  const [color] = useState(randomProjectColor);

  async function createProject(values: ProjectValues, importClassroom: boolean) {
    const project = { id: crypto.randomUUID(), ...values };
    await actions.save(project);
    onChange(false);
    void navigate({
      to: "/projects/$projectId",
      params: { projectId: project.id },
      search: importClassroom ? { import: "classroom" } : {},
    });
  }

  return (
    <Dialog open={open} onOpenChange={onChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogTitle>Новий проект</DialogTitle>
        <ProjectForm
          initialColor={color}
          submitLabel="Створити проект"
          secondaryLabel="Створити й імпортувати з Classroom"
          onSave={createProject}
        />
      </DialogContent>
    </Dialog>
  );
}
