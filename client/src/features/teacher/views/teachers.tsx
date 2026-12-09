import AddRow from "@/shared/components/add-row";
import type { Teacher } from "@/shared/types/types";
import TeacherRow from "@/features/teacher/components/teacher-row";

export default function Teachers({
  teachers,
  onAdd,
}: {
  teachers: Teacher[];
  onAdd: () => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-190 table-fixed border-collapse text-sm"
        aria-label="Список викладачів"
      >
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[30%] px-6 py-3 font-medium">
              Ім’я та прізвище
            </th>
            <th scope="col" className="w-[34%] px-6 py-3 font-medium">
              Нотатки
            </th>
            <th scope="col" className="px-6 py-3 font-medium">
              Email
            </th>
            <th scope="col" className="w-16 px-4 py-3 font-medium">
              <span className="sr-only">Дії</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((teacher) => (
            <TeacherRow
              key={teacher.id}
              teacher={teacher}
            />
          ))}
          {!teachers.length && (
            <tr>
              <td
                colSpan={4}
                className="px-6 py-10 text-center text-muted-foreground"
              >
                Викладачів ще немає.
              </td>
            </tr>
          )}
          <tr>
            <td colSpan={4}>
              <AddRow className="px-6" onClick={onAdd}>
                Додати викладача
              </AddRow>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
