import DeleteAction from "@/shared/components/delete-action";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import type { Teacher } from "@/shared/types/types";
import { useTeacherRow } from "../hooks/use-teacher-row";
import TeacherNotes from "./teacher-notes";
import TeacherForm from "./teacher-form";

export default function TeacherRow({ teacher }: {
  teacher: Teacher;
}) {
  const { editing, setEditing, save, remove, pending } = useTeacherRow(teacher);

  return (
    <tr
      className="group/teacher cursor-pointer hover:bg-sidebar-accent focus-within:bg-sidebar-accent"
      onClick={(event) => {
        if (pending || editing || (event.target instanceof Element && event.target.closest("a, button, [role='dialog']"))) return;
        setEditing(true);
      }}
    >
      <td className="px-6 py-3 align-middle">
        <Dialog open={editing} onOpenChange={setEditing}>
          <DialogTrigger asChild>
            <button
              type="button" disabled={pending}
              className="max-w-full cursor-pointer rounded-sm text-left font-[550] wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={`Редагувати викладача ${teacher.name}`}
            >
              {teacher.name}
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <DialogTitle>Редагування викладача</DialogTitle>
            <TeacherForm teacher={teacher} onSave={save} onCancel={() => setEditing(false)} />
          </DialogContent>
        </Dialog>
      </td>
      <td className="px-6 py-3 text-muted-foreground wrap-anywhere"><TeacherNotes notes={teacher.notes} /></td>
      <td className="px-6 py-3 text-muted-foreground wrap-anywhere">
        {teacher.contacts.email ? (
          <a className="rounded-sm hover:text-(--green) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`mailto:${teacher.contacts.email}`}>
            {teacher.contacts.email}
          </a>
        ) : "—"}
      </td>
      <td className="px-4 py-3 align-middle">
        <DeleteAction
          className="flex justify-end [&>button:hover]:text-[#ed8d8d] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-120 group-hover/teacher:opacity-100 group-focus-within/teacher:opacity-100 has-data-delete-pending:opacity-100"
          label="Видалити викладача"
          ariaLabel={`Видалити викладача ${teacher.name}`}
          errorMessage="Не вдалося видалити викладача."
          disabled={pending}
          onDelete={remove}
        />
      </td>
    </tr>
  );
}
