import H1 from "@/shared/components/typography/h1";
import H2 from "@/shared/components/typography/h2";
import Teachers from "@/features/teacher/views/teachers";
import TeacherForm from "@/features/teacher/components/teacher-form";
import { useTeachers } from "@/features/teacher/hooks/use-teachers";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import Notes from "@/features/note/views/notes";

export default function NotesTeacherPage() {
  const { teachers, adding, setAdding, addTeacher } =
    useTeachers();
  return (
    <>
      <H1>Нотатки й викладачі</H1>
      <div className="notes-workspace grid grid-cols-1 content-start gap-12 pb-35 min-[851px]:flex-1 *:min-w-0 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h2]:text-base [&_h2]:font-semibold max-[767px]:pb-0">
        <Notes />
        <section aria-label="Викладачі">
          <header className="mb-6">
            <H2>Викладачі</H2>
          </header>
          <Teachers
            teachers={teachers}
            onAdd={() => setAdding(true)}
          />
          <Dialog open={adding} onOpenChange={setAdding}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
              <DialogTitle>Додати викладача</DialogTitle>
              <TeacherForm
                onSave={addTeacher}
                onCancel={() => setAdding(false)}
              />
            </DialogContent>
          </Dialog>
        </section>
      </div>
    </>
  );
}
